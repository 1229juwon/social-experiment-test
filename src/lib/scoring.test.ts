import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { experiments, type Experiment, type MoralAxis } from "@/lib/experiments";
import { computeExperimentResult, MIXED_GAP_PERCENT, MORAL_AXES, type AnswerMap } from "@/lib/scoring";

/** 문항마다 선택지 하나씩, 가능한 모든 응답 조합 */
function allAnswerCombinations(experiment: Experiment): AnswerMap[] {
  return experiment.questions.reduce<AnswerMap[]>(
    (combos, question) => combos.flatMap((combo) => question.choices.map((choice) => ({ ...combo, [question.id]: choice.id }))),
    [{}],
  );
}

function makeExperiment(questions: Array<Array<Partial<Record<MoralAxis, number>>>>): Experiment {
  return {
    id: "fixture",
    title: "fixture",
    subtitle: "",
    description: "",
    tags: [],
    analysisLens: [],
    questions: questions.map((choices, questionIndex) => ({
      id: `q${questionIndex}`,
      title: `q${questionIndex}`,
      scenario: "",
      choices: choices.map((scores, choiceIndex) => ({ id: `c${choiceIndex}`, title: `c${choiceIndex}`, detail: "", scores })),
    })),
  };
}

const percentOf = (result: ReturnType<typeof computeExperimentResult>, axis: MoralAxis) =>
  result.percentages.find((item) => item.axis === axis)!.percent;

describe("computeExperimentResult: 실제 실험 데이터", () => {
  for (const experiment of experiments) {
    it(`${experiment.id}: 모든 응답 조합에서 비율 합이 100이고 유형이 정해진다`, () => {
      for (const answers of allAnswerCombinations(experiment)) {
        const result = computeExperimentResult(experiment, answers);
        const sum = result.percentages.reduce((total, item) => total + item.percent, 0);
        assert.equal(sum, 100, JSON.stringify(answers));
        assert.equal(result.answeredCount, experiment.questions.length);
        assert.equal(result.progressPercent, 100);
        assert.ok(result.personalityType, "성향 유형이 비어 있음");
        assert.ok(MORAL_AXES.includes(result.topAxis));
      }
    });
  }

  it("모든 선택지가 7개 윤리 축 중 하나 이상에 양수 점수를 준다", () => {
    for (const experiment of experiments) {
      for (const question of experiment.questions) {
        for (const choice of question.choices) {
          const positive = MORAL_AXES.some((axis) => (choice.scores[axis] ?? 0) > 0);
          assert.ok(positive, `${experiment.id}/${question.id}/${choice.id}`);
        }
      }
    }
  });
});

describe("computeExperimentResult: 채점 규칙", () => {
  it("응답이 없으면 모든 비율이 0이고 혼합형으로 보지 않는다", () => {
    const result = computeExperimentResult(experiments[0], {});
    assert.equal(result.answeredCount, 0);
    assert.equal(result.progressPercent, 0);
    assert.equal(result.isMixed, false);
    assert.ok(result.percentages.every((item) => item.percent === 0));
  });

  it("문항당 기여도를 1로 정규화한다: 점수가 큰 선택지가 결과를 독차지하지 않는다", () => {
    // 1번 문항은 공리주의 9점, 2번 문항은 의무론 1점. 원점수로는 9:1이지만 정규화하면 50:50
    const experiment = makeExperiment([[{ utilitarian: 9 }], [{ deontological: 1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0", q1: "c0" });
    assert.equal(percentOf(result, "utilitarian"), 50);
    assert.equal(percentOf(result, "deontological"), 50);
    assert.equal(result.isMixed, true);
    assert.equal(result.personalityType.id, "pragmatic-hybrid");
  });

  it("비율 반올림은 최대 잔여법으로 합을 정확히 100으로 맞춘다", () => {
    // 세 축이 1/3씩: 33.33... → 34, 33, 33
    const experiment = makeExperiment([[{ utilitarian: 1, deontological: 1, care: 1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0" });
    const values = ["utilitarian", "deontological", "care"].map((axis) => percentOf(result, axis as MoralAxis));
    assert.deepEqual(values, [34, 33, 33]);
  });

  it(`1·2위 차이가 ${MIXED_GAP_PERCENT}%p 이상이면 1위 축의 유형이 된다`, () => {
    const experiment = makeExperiment([[{ care: 1 }], [{ care: 1 }], [{ justice: 1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0", q1: "c0", q2: "c0" });
    assert.equal(result.topAxis, "care");
    assert.equal(result.isMixed, false);
    assert.equal(result.personalityType.id, "relational-carer");
  });

  it("성스러움 축이 1위면 원칙형(firm-deontologist)으로 분류한다", () => {
    const experiment = makeExperiment([[{ sanctity: 2 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0" });
    assert.equal(result.topAxis, "sanctity");
    assert.equal(result.personalityType.id, "firm-deontologist");
  });

  it("동점이면 그 축이 가장 강하게 반영된 문항 수로 1위를 가린다", () => {
    // 가중치는 둘 다 1이지만 virtue는 q0에서 단독 최고점, autonomy는 q1에서 virtue와 함께 최고점
    const experiment = makeExperiment([[{ virtue: 2, autonomy: 1 }], [{ autonomy: 2, virtue: 1 }], [{ virtue: 1, autonomy: 1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0", q1: "c0", q2: "c0" });
    assert.equal(percentOf(result, "virtue"), percentOf(result, "autonomy"));
    assert.equal(result.topAxis, "virtue", "같은 조건이면 축 정의 순서가 앞선 virtue");
  });

  it("존재하지 않는 선택지 id는 응답하지 않은 것으로 본다", () => {
    const experiment = makeExperiment([[{ care: 1 }], [{ justice: 1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0", q1: "does-not-exist" });
    assert.equal(result.answeredCount, 1);
    assert.equal(result.progressPercent, 50);
    assert.equal(percentOf(result, "care"), 100);
  });

  it("음수 점수는 원점수에는 반영하지만 비율에는 반영하지 않는다", () => {
    const experiment = makeExperiment([[{ utilitarian: 2, deontological: -1 }]]);
    const result = computeExperimentResult(experiment, { q0: "c0" });
    assert.equal(result.axisScore.deontological, -1);
    assert.equal(percentOf(result, "deontological"), 0);
    assert.equal(percentOf(result, "utilitarian"), 100);
  });
});
