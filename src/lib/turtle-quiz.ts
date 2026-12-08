/* ─────────────────────────────────────────────
   바다거북스프(상황 추리) — 타입, 세션, 진행 엔진
   클라이언트에서도 import 하므로 서버 전용 코드(AI 호출, 프롬프트)는
   turtle-quiz-judge.ts 에 둔다.
   ───────────────────────────────────────────── */

export type JudgeLabel =
  | "YES"
  | "NO"
  | "IRRELEVANT"
  | "AMBIGUOUS"
  | "INVALID"
  | "FORBIDDEN";

export type Difficulty = "EASY" | "NORMAL" | "HARD";

export interface TurtleQuiz {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: Difficulty;

  /** 사용자에게 처음 공개되는 문제 */
  prompt: string;

  /** 진상(최종 정답). 플레이 중 직접 노출 금지 */
  solution: string;

  /**
   * 진상에서 확정된 사실. 질문 판정의 근거가 된다.
   * 핵심 사실뿐 아니라 "엘리베이터는 정상 작동한다"처럼 플레이어가 자주 묻는
   * 오답 방향을 닫아 주는 사실도 넣으면 판정이 안정된다.
   */
  facts: QuizFact[];

  /** FORBIDDEN 으로 판정할 입력 예시 */
  forbiddenTopics: ForbiddenTopic[];

  /** 단계별 힌트. 사용자가 요청했을 때만 노출 */
  hints: Hint[];

  /** 정답 인정 조건. 하나라도 충족하면 정답 */
  solveConditions: SolveCondition[];
}

/** 클라이언트에 넘겨도 되는 퀴즈 정보(진상·사실·힌트 원문 제외) */
export interface PublicTurtleQuiz {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: Difficulty;
  prompt: string;
  hintCount: number;
}

export function toPublicQuiz(quiz: TurtleQuiz): PublicTurtleQuiz {
  return {
    id: quiz.id,
    title: quiz.title,
    subtitle: quiz.subtitle,
    description: quiz.description,
    difficulty: quiz.difficulty,
    prompt: quiz.prompt,
    hintCount: quiz.hints.length,
  };
}

export interface QuizFact {
  id: string;
  description: string;
}

export interface ForbiddenTopic {
  id: string;
  description: string;
  examples: string[];
}

export interface Hint {
  level: number;
  text: string;
}

export interface SolveCondition {
  id: string;
  description: string;
  requiredFactIds: string[];
}

export interface PlayerQuestion {
  text: string;
  askedAt: Date;
  /** 판정 결과. 이후 판정의 일관성 유지를 위해 프롬프트에 포함된다 */
  label?: JudgeLabel;
}

export type JudgeSource = "ai" | "fallback" | "precheck";

export interface JudgeResult {
  label: JudgeLabel;
  message: string;

  /** 턴을 소모할지 여부. 애매한 질문은 보통 false */
  consumeTurn: boolean;

  /** 관련된 핵심 사실 ID */
  relatedFactIds?: string[];

  /** 입력이 진상 전체를 설명하는 추리인지(정답 제출 유도용) */
  isFullSolution?: boolean;

  /** 디버깅/관리자용. 사용자에게 그대로 노출하지 않는다. */
  reason?: string;

  /** 판정 주체. ai 호출 실패 시 fallback. 평가/모니터링용 */
  source?: JudgeSource;
}

export type SolveVerdict = "SOLVED" | "PARTIAL" | "WRONG";

export interface SolveResult {
  solved: boolean;
  verdict: SolveVerdict;
  message: string;
  matchedFactIds: string[];
  session: QuizSession;
  reason?: string;
  source?: JudgeSource;
}

export interface QuizSession {
  quizId: string;
  startedAt: Date;
  questions: PlayerQuestion[];
  usedHintLevels: number[];
  solved: boolean;
}

export interface JudgeContext {
  quiz: TurtleQuiz;
  session: QuizSession;
  question: PlayerQuestion;
}

export interface QuizJudge {
  judge(context: JudgeContext): Promise<JudgeResult>;
}

const JUDGE_LABELS: readonly JudgeLabel[] = ["YES", "NO", "IRRELEVANT", "AMBIGUOUS", "INVALID", "FORBIDDEN"];

export function isJudgeLabel(value: unknown): value is JudgeLabel {
  return typeof value === "string" && (JUDGE_LABELS as readonly string[]).includes(value);
}

/** 턴을 소모하지 않는 라벨(질문이 성립하지 않은 경우) */
export function labelConsumesTurn(label: JudgeLabel): boolean {
  return label !== "AMBIGUOUS" && label !== "INVALID" && label !== "FORBIDDEN";
}

function asDate(value: unknown, fallback: Date): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }

  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  return fallback;
}

function asQuestionList(value: unknown): PlayerQuestion[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const record = item as Record<string, unknown>;
      if (typeof record.text !== "string") {
        return null;
      }

      const question: PlayerQuestion = {
        text: record.text.slice(0, 300),
        askedAt: asDate(record.askedAt, new Date()),
      };
      if (isJudgeLabel(record.label)) {
        question.label = record.label;
      }
      return question;
    })
    .filter((item): item is PlayerQuestion => Boolean(item))
    .slice(-50);
}

function asHintLevels(value: unknown): number[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is number => typeof item === "number");
}

export function createQuizSession(quizId: string): QuizSession {
  return {
    quizId,
    startedAt: new Date(),
    questions: [],
    usedHintLevels: [],
    solved: false,
  };
}

export function restoreQuizSession(value: unknown, quizId: string): QuizSession {
  if (!value || typeof value !== "object") {
    return createQuizSession(quizId);
  }

  const record = value as Record<string, unknown>;
  const fallback = createQuizSession(quizId);

  return {
    quizId: typeof record.quizId === "string" ? record.quizId : quizId,
    startedAt: asDate(record.startedAt, fallback.startedAt),
    questions: asQuestionList(record.questions),
    usedHintLevels: asHintLevels(record.usedHintLevels),
    solved: record.solved === true,
  };
}

export class TurtleQuizEngine {
  constructor(private readonly judge: QuizJudge) {}

  async ask(
    quiz: TurtleQuiz,
    session: QuizSession,
    questionText: string,
  ): Promise<{ session: QuizSession; result: JudgeResult }> {
    const question: PlayerQuestion = {
      text: questionText.trim(),
      askedAt: new Date(),
    };

    const precheck = this.precheck(question.text);
    if (precheck) {
      return {
        session,
        result: { ...precheck, source: "precheck" },
      };
    }

    const result = await this.judge.judge({ quiz, session, question });

    const nextSession: QuizSession = result.consumeTurn
      ? {
          ...session,
          questions: [...session.questions, { ...question, label: result.label }],
        }
      : session;

    return { session: nextSession, result };
  }

  getHint(quiz: TurtleQuiz, session: QuizSession): { session: QuizSession; hint?: Hint } {
    const nextHint = quiz.hints.find(
      (hint) => !session.usedHintLevels.includes(hint.level),
    );

    if (!nextHint) {
      return { session };
    }

    return {
      session: {
        ...session,
        usedHintLevels: [...session.usedHintLevels, nextHint.level],
      },
      hint: nextHint,
    };
  }

  /** AI 호출 전에 걸러낼 수 있는 명백한 경우만 처리한다. 의미 판단은 AI에 맡긴다. */
  private precheck(questionText: string): Omit<JudgeResult, "source"> | null {
    if (!questionText) {
      return {
        label: "INVALID",
        message: "질문을 입력해 주세요.",
        consumeTurn: false,
        reason: "empty question",
      };
    }

    if (questionText.length > 300) {
      return {
        label: "INVALID",
        message: "질문이 너무 깁니다. 하나의 예/아니오 질문으로 줄여 주세요.",
        consumeTurn: false,
        reason: "question too long",
      };
    }

    if ((questionText.match(/[?？]/g) ?? []).length >= 2) {
      return {
        label: "AMBIGUOUS",
        message: "질문이 여러 개 섞여 있습니다. 하나씩 물어봐 주세요.",
        consumeTurn: false,
        reason: "multiple questions",
      };
    }

    return null;
  }
}
