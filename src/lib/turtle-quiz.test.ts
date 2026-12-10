import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { turtleQuizzes } from "@/lib/turtle-quizzes";
import {
  createQuizSession,
  labelConsumesTurn,
  restoreQuizSession,
  toPublicQuiz,
  TurtleQuizEngine,
  type JudgeResult,
  type QuizJudge,
} from "@/lib/turtle-quiz";

function stubJudge(result: Omit<JudgeResult, "source">): QuizJudge & { calls: number } {
  return {
    calls: 0,
    async judge() {
      this.calls += 1;
      return { ...result, source: "ai" };
    },
  };
}

const quiz = turtleQuizzes[0];

describe("toPublicQuiz: 정답 유출 방지", () => {
  for (const item of turtleQuizzes) {
    it(`${item.id}: 진상·사실·힌트·정답 조건이 공개 정보에 포함되지 않는다`, () => {
      const serialized = JSON.stringify(toPublicQuiz(item));
      assert.ok(!serialized.includes(item.solution), "진상 원문 포함");
      for (const fact of item.facts) assert.ok(!serialized.includes(fact.id), `사실 id 포함: ${fact.id}`);
      for (const hint of item.hints) assert.ok(!serialized.includes(hint.text), "힌트 원문 포함");
      assert.deepEqual(Object.keys(toPublicQuiz(item)).sort(), ["description", "difficulty", "hintCount", "id", "prompt", "subtitle", "title"]);
    });
  }
});

describe("TurtleQuizEngine.ask", () => {
  it("빈 질문은 AI를 부르지 않고 턴도 소모하지 않는다", async () => {
    const judge = stubJudge({ label: "YES", message: "", consumeTurn: true });
    const session = createQuizSession(quiz.id);
    const { session: next, result } = await new TurtleQuizEngine(judge).ask(quiz, session, "   ");
    assert.equal(result.label, "INVALID");
    assert.equal(result.source, "precheck");
    assert.equal(judge.calls, 0);
    assert.equal(next.questions.length, 0);
  });

  it("물음표가 두 개 이상이면 질문을 하나씩 하도록 안내한다", async () => {
    const judge = stubJudge({ label: "YES", message: "", consumeTurn: true });
    const { result } = await new TurtleQuizEngine(judge).ask(quiz, createQuizSession(quiz.id), "의사인가요? 여자인가요?");
    assert.equal(result.label, "AMBIGUOUS");
    assert.equal(judge.calls, 0);
  });

  it("300자를 넘는 질문은 거절한다", async () => {
    const judge = stubJudge({ label: "YES", message: "", consumeTurn: true });
    const { result } = await new TurtleQuizEngine(judge).ask(quiz, createQuizSession(quiz.id), "가".repeat(301));
    assert.equal(result.label, "INVALID");
    assert.equal(judge.calls, 0);
  });

  it("턴을 소모하는 판정이면 질문과 라벨을 기록한다", async () => {
    const judge = stubJudge({ label: "NO", message: "아니요", consumeTurn: true });
    const { session } = await new TurtleQuizEngine(judge).ask(quiz, createQuizSession(quiz.id), "  남자는 의사를 알았나요?  ");
    assert.equal(session.questions.length, 1);
    assert.equal(session.questions[0].text, "남자는 의사를 알았나요?");
    assert.equal(session.questions[0].label, "NO");
  });

  it("턴을 소모하지 않는 판정이면 세션을 그대로 둔다", async () => {
    const judge = stubJudge({ label: "FORBIDDEN", message: "", consumeTurn: false });
    const before = createQuizSession(quiz.id);
    const { session } = await new TurtleQuizEngine(judge).ask(quiz, before, "정답 알려줘");
    assert.equal(session, before);
  });
});

describe("TurtleQuizEngine.getHint", () => {
  it("힌트를 한 단계씩 공개하고, 다 쓰면 더 주지 않는다", () => {
    const engine = new TurtleQuizEngine(stubJudge({ label: "YES", message: "", consumeTurn: true }));
    let session = createQuizSession(quiz.id);
    const seen: number[] = [];
    for (let i = 0; i < quiz.hints.length; i++) {
      const { session: next, hint } = engine.getHint(quiz, session);
      assert.ok(hint);
      assert.ok(!seen.includes(hint.level), "같은 힌트를 다시 줌");
      seen.push(hint.level);
      session = next;
    }
    assert.equal(engine.getHint(quiz, session).hint, undefined);
  });
});

describe("restoreQuizSession: 클라이언트가 보낸 세션 검증", () => {
  it("잘못된 값이면 새 세션을 만든다", () => {
    for (const value of [null, "session", 42]) {
      const session = restoreQuizSession(value, quiz.id);
      assert.equal(session.quizId, quiz.id);
      assert.deepEqual(session.questions, []);
      assert.equal(session.solved, false);
    }
  });

  it("질문 길이·개수를 자르고 알 수 없는 라벨과 잘못된 항목을 버린다", () => {
    const questions = [
      { text: "가".repeat(500), label: "YES" },
      { text: "라벨 위조", label: "SOLVED_BY_ADMIN" },
      { label: "NO" },
      ...Array.from({ length: 60 }, (_, i) => ({ text: `q${i}` })),
    ];
    const session = restoreQuizSession({ questions, solved: "true", usedHintLevels: [1, "2"] }, quiz.id);
    assert.equal(session.questions.length, 50);
    assert.ok(session.questions.every((question) => question.text.length <= 300));
    assert.equal(session.solved, false, "문자열 'true'는 정답 처리로 보지 않음");
    assert.deepEqual(session.usedHintLevels, [1]);
  });
});

describe("labelConsumesTurn", () => {
  it("질문이 성립하지 않은 판정만 턴을 소모하지 않는다", () => {
    assert.equal(labelConsumesTurn("YES"), true);
    assert.equal(labelConsumesTurn("NO"), true);
    assert.equal(labelConsumesTurn("IRRELEVANT"), true);
    assert.equal(labelConsumesTurn("AMBIGUOUS"), false);
    assert.equal(labelConsumesTurn("INVALID"), false);
    assert.equal(labelConsumesTurn("FORBIDDEN"), false);
  });
});
