/* ─────────────────────────────────────────────
   트롤리 실험 채점 (클라이언트·서버 공용)

   - 문항당 기여도를 1로 정규화한다. 선택지마다 점수 합이 달라(예: 3점 vs 9점)
     점수가 큰 선택지가 결과를 과도하게 끌어가는 문제를 막기 위함이다.
     percent = (정규화 가중치 합 / 응답 수) 를 최대 잔여법으로 반올림해 합이 정확히 100.
   - 1위 동점은 (1) 그 축이 가장 강하게 반영된 문항 수 → (2) 원점수 → (3) 축 정의 순서로 가른다.
   - 1·2위 차이가 MIXED_GAP_PERCENT 미만이면 혼합형(pragmatic-hybrid)으로 본다.
   ───────────────────────────────────────────── */
import {
  personalityTypes,
  type Experiment,
  type MoralAxis,
  type MoralSignal,
  type PersonalityType,
} from "@/lib/experiments";

export const MORAL_AXES: readonly MoralAxis[] = [
  "utilitarian",
  "deontological",
  "virtue",
  "care",
  "autonomy",
  "justice",
  "sanctity",
];

/** 1·2위 percent 차이가 이 값 미만이면 혼합형 */
export const MIXED_GAP_PERCENT = 10;

const AXIS_PERSONALITY: Record<MoralAxis, string> = {
  utilitarian: "cold-utilitarian",
  deontological: "firm-deontologist",
  virtue: "virtue-idealist",
  care: "relational-carer",
  autonomy: "autonomy-guardian",
  justice: "justice-seeker",
  // 별도 유형이 없어 '넘지 말아야 할 선'을 중시하는 원칙형으로 묶는다
  sanctity: "firm-deontologist",
};

const HYBRID_PERSONALITY_ID = "pragmatic-hybrid";

export type AnswerMap = Record<string, string>;

export type AxisScore = Record<MoralAxis, number>;

export type AxisPercentage = {
  axis: MoralAxis;
  /** 원점수 누적(표시용) */
  score: number;
  /** 문항당 1로 정규화한 가중치 누적 */
  weight: number;
  percent: number;
};

export type SelectedAnswer = {
  questionId: string;
  questionTitle: string;
  scenario: string;
  choiceId: string;
  choiceTitle: string;
  choiceDetail: string;
  scores: Partial<Record<MoralAxis, number>>;
  signals: MoralSignal[];
};

export type ExperimentResult = {
  axisScore: AxisScore;
  topAxis: MoralAxis;
  /** 1·2위 차이가 작아 뚜렷한 한 축이 없음 */
  isMixed: boolean;
  personalityType: PersonalityType;
  totalScore: number;
  percentages: AxisPercentage[];
  selectedAnswers: SelectedAnswer[];
  answeredCount: number;
  totalQuestions: number;
  progressPercent: number;
};

function emptyAxisRecord(): AxisScore {
  return Object.fromEntries(MORAL_AXES.map((axis) => [axis, 0])) as AxisScore;
}

/** 최대 잔여법: 각 항목을 내림한 뒤 남은 몫을 소수부가 큰 순서로 1씩 배분해 합을 정확히 100으로 맞춘다 */
function toPercentages(weights: AxisScore): Record<MoralAxis, number> {
  const total = MORAL_AXES.reduce((sum, axis) => sum + Math.max(0, weights[axis]), 0);
  const result = emptyAxisRecord();
  if (total <= 0) return result;

  const raw = MORAL_AXES.map((axis) => ({ axis, value: (Math.max(0, weights[axis]) / total) * 100 }));
  let remaining = 100;
  for (const item of raw) {
    result[item.axis] = Math.floor(item.value);
    remaining -= result[item.axis];
  }
  raw
    .map((item) => ({ ...item, fraction: item.value - Math.floor(item.value) }))
    .sort((a, b) => b.fraction - a.fraction || MORAL_AXES.indexOf(a.axis) - MORAL_AXES.indexOf(b.axis))
    .slice(0, remaining)
    .forEach((item) => {
      result[item.axis] += 1;
    });
  return result;
}

export function countDominantAxisSelections(selectedAnswers: SelectedAnswer[]): AxisScore {
  const counts = emptyAxisRecord();

  for (const answer of selectedAnswers) {
    const maxScore = Math.max(...MORAL_AXES.map((axis) => answer.scores[axis] ?? -Infinity));
    if (!Number.isFinite(maxScore) || maxScore <= 0) continue;
    for (const axis of MORAL_AXES) {
      if ((answer.scores[axis] ?? -Infinity) === maxScore) {
        counts[axis] += 1;
      }
    }
  }

  return counts;
}

export function getPersonalityTypeById(id: string): PersonalityType {
  return (
    personalityTypes.find((type) => type.id === id) ??
    personalityTypes.find((type) => type.id === HYBRID_PERSONALITY_ID)!
  );
}

export function computeExperimentResult(experiment: Experiment, answers: AnswerMap): ExperimentResult {
  const axisScore = emptyAxisRecord();
  const axisWeight = emptyAxisRecord();
  const selectedAnswers: SelectedAnswer[] = [];

  for (const question of experiment.questions) {
    const selectedId = answers[question.id];
    if (!selectedId) continue;

    const selectedChoice = question.choices.find((choice) => choice.id === selectedId);
    if (!selectedChoice) continue;

    const positiveSum = MORAL_AXES.reduce((sum, axis) => sum + Math.max(0, selectedChoice.scores[axis] ?? 0), 0);
    for (const axis of MORAL_AXES) {
      const score = selectedChoice.scores[axis] ?? 0;
      axisScore[axis] += score;
      if (positiveSum > 0) {
        axisWeight[axis] += Math.max(0, score) / positiveSum;
      }
    }

    selectedAnswers.push({
      questionId: question.id,
      questionTitle: question.title,
      scenario: question.scenario,
      choiceId: selectedChoice.id,
      choiceTitle: selectedChoice.title,
      choiceDetail: selectedChoice.detail,
      scores: selectedChoice.scores,
      signals: selectedChoice.signals ?? [],
    });
  }

  const totalQuestions = experiment.questions.length;
  const answeredCount = selectedAnswers.length;
  const progressPercent = totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100);
  const totalScore = MORAL_AXES.reduce((sum, axis) => sum + axisScore[axis], 0);

  const percentByAxis = toPercentages(axisWeight);
  const percentages: AxisPercentage[] = MORAL_AXES.map((axis) => ({
    axis,
    score: axisScore[axis],
    weight: axisWeight[axis],
    percent: percentByAxis[axis],
  }));

  const dominantCounts = countDominantAxisSelections(selectedAnswers);
  const ranked = [...percentages].sort(
    (a, b) =>
      b.weight - a.weight ||
      dominantCounts[b.axis] - dominantCounts[a.axis] ||
      b.score - a.score ||
      MORAL_AXES.indexOf(a.axis) - MORAL_AXES.indexOf(b.axis),
  );
  const topAxis = ranked[0]?.axis ?? "utilitarian";
  const gap = (ranked[0]?.percent ?? 0) - (ranked[1]?.percent ?? 0);
  const isMixed = answeredCount > 0 && gap < MIXED_GAP_PERCENT;

  return {
    axisScore,
    topAxis,
    isMixed,
    personalityType: getPersonalityTypeById(isMixed ? HYBRID_PERSONALITY_ID : AXIS_PERSONALITY[topAxis]),
    totalScore,
    percentages,
    selectedAnswers,
    answeredCount,
    totalQuestions,
    progressPercent,
  };
}
