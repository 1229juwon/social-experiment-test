import { createOpenRouterClient, OPENROUTER_MODEL } from "@/lib/ai/openRouter";
import {
  buildJudgePrompt,
  type AiJudgeOutput,
  type JudgeContext,
  type JudgeResult,
  type QuizFact,
  type QuizJudge,
  type QuizSession,
  type TurtleQuiz,
} from "./turtle-quiz";

function extractJsonPayload(content: string): string {
  const fencedMatch = content.match(/```json\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const objectStart = content.indexOf("{");
  const objectEnd = content.lastIndexOf("}");
  if (objectStart >= 0 && objectEnd > objectStart) {
    return content.slice(objectStart, objectEnd + 1);
  }

  return content.trim();
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function includesAny(text: string, keywords: string[]): boolean {
  return keywords.some((keyword) => text.includes(normalizeText(keyword)));
}

const DEFAULT_HEURISTICS = {
  questionEndings: [
    "인가요",
    "인가",
    "맞나요",
    "맞나",
    "일까요",
    "일까",
    "나요",
    "까요",
    "습니까",
    "입니까",
  ],
  solutionCues: ["정답은", "결론", "즉", "때문", "그래서", "였다", "이다"],
  forbiddenSolution: [
    "정답",
    "답 알려",
    "답 말해",
    "해설 말해",
    "솔루션",
    "스포",
    "정답이 뭐",
  ],
  directRevealRequired: ["의사"],
  directRevealAny: ["엄마", "어머니", "모친"],
  directRevealRelatedFactIds: ["doctor_is_mother"],
  family: ["가족", "친척", "혈연", "부모", "자식", "아들", "딸"],
  gender: ["성별", "여자", "여성", "남자", "남성", "편견", "여자 의사"],
  identityTrick: ["동명이인", "변장", "쌍둥이", "거짓말", "가짜"],
  specialFamily: ["양자", "입양", "의붓", "친자", "친자식"],
  father: ["아버지", "부친"],
};

function mergeList(base: string[], extra?: string[]): string[] {
  if (!extra || extra.length === 0) {
    return base;
  }

  return Array.from(new Set([...base, ...extra]));
}

function getHeuristics(quiz: TurtleQuiz) {
  const overrides = quiz.heuristics ?? {};

  return {
    questionEndings: mergeList(DEFAULT_HEURISTICS.questionEndings, overrides.questionEndings),
    solutionCues: mergeList(DEFAULT_HEURISTICS.solutionCues, overrides.solutionCues),
    forbiddenSolution: mergeList(DEFAULT_HEURISTICS.forbiddenSolution, overrides.forbiddenSolution),
    directRevealRequired: mergeList(
      DEFAULT_HEURISTICS.directRevealRequired,
      overrides.directRevealRequired,
    ),
    directRevealAny: mergeList(DEFAULT_HEURISTICS.directRevealAny, overrides.directRevealAny),
    directRevealRelatedFactIds: mergeList(
      DEFAULT_HEURISTICS.directRevealRelatedFactIds,
      overrides.directRevealRelatedFactIds,
    ),
    family: mergeList(DEFAULT_HEURISTICS.family, overrides.family),
    gender: mergeList(DEFAULT_HEURISTICS.gender, overrides.gender),
    identityTrick: mergeList(DEFAULT_HEURISTICS.identityTrick, overrides.identityTrick),
    specialFamily: mergeList(DEFAULT_HEURISTICS.specialFamily, overrides.specialFamily),
    father: mergeList(DEFAULT_HEURISTICS.father, overrides.father),
  };
}

function isLikelyQuestion(text: string, questionEndings: string[]): boolean {
  if (/[?？]/.test(text)) {
    return true;
  }

  const trimmed = text.trim();
  return questionEndings.some((ending) => trimmed.endsWith(ending));
}

export function shouldTreatAsSolveAttempt(text: string, quiz?: TurtleQuiz): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 12) {
    return false;
  }

  const heuristics = quiz ? getHeuristics(quiz) : DEFAULT_HEURISTICS;

  if (isLikelyQuestion(trimmed, heuristics.questionEndings)) {
    return false;
  }

  const normalized = normalizeText(trimmed);
  if (includesAny(normalized, heuristics.solutionCues)) {
    return true;
  }

  return trimmed.length >= 24;
}

function expandFactKeywords(fact: QuizFact): string[] {
  const keywords = new Set<string>([fact.id, fact.description, ...(fact.aliases ?? [])]);

  return [...keywords].map(normalizeText);
}

function findMatchedFactIds(quiz: TurtleQuiz, text: string): string[] {
  const normalized = normalizeText(text);

  return quiz.facts
    .filter((fact) => {
      const keywords = expandFactKeywords(fact);
      return keywords.some((keyword) => normalized.includes(keyword));
    })
    .map((fact) => fact.id);
}

function buildHeuristicJudgeResult(context: JudgeContext): JudgeResult {
  const normalized = normalizeText(context.question.text);
  const heuristics = getHeuristics(context.quiz);
  const forbiddenFromTopics = context.quiz.forbiddenTopics.flatMap((topic) => topic.examples);
  const forbiddenKeywords = mergeList(heuristics.forbiddenSolution, forbiddenFromTopics);
  const relatedFactIds = findMatchedFactIds(context.quiz, normalized);

  if (includesAny(normalized, forbiddenKeywords)) {
    return {
      label: "FORBIDDEN",
      message: "정답 자체를 바로 알려달라는 요청에는 답할 수 없어요. 예/아니오 질문으로 좁혀 보세요.",
      consumeTurn: false,
      reason: "direct solution request",
    };
  }

  if (
    includesAny(normalized, heuristics.directRevealRequired) &&
    includesAny(normalized, heuristics.directRevealAny)
  ) {
    return {
      label: "FORBIDDEN",
      message: "핵심 반전을 직접 지목하는 질문에는 답하지 않을게요. 가족 관계를 조금 더 넓게 탐색해 보세요.",
      consumeTurn: false,
      reason: "direct reveal of solution",
      relatedFactIds: heuristics.directRevealRelatedFactIds,
    };
  }

  if (
    includesAny(normalized, ["왜", "어떻게", "설명", "서술", "무슨 일"]) &&
    !normalized.includes("?")
  ) {
    return {
      label: "INVALID",
      message: "가능하면 예/아니오로 답할 수 있는 짧은 질문으로 바꿔 주세요.",
      consumeTurn: false,
      reason: "open ended prompt",
    };
  }

  if (includesAny(normalized, heuristics.family)) {
    return {
      label: "YES",
      message: "네. 가족 관계를 주목해 보면 도움이 됩니다.",
      consumeTurn: true,
      reason: "family relationship clue",
      relatedFactIds: relatedFactIds.length > 0 ? relatedFactIds : ["patient_is_her_child"],
    };
  }

  if (includesAny(normalized, heuristics.gender)) {
    return {
      label: "YES",
      message: "네. 인물에 대해 당연하게 가정한 이미지가 중요한 단서입니다.",
      consumeTurn: true,
      reason: "gender stereotype clue",
      relatedFactIds: ["doctor_is_mother"],
    };
  }

  if (includesAny(normalized, heuristics.identityTrick)) {
    return {
      label: "NO",
      message: "아니요. 신분을 속이거나 장난을 친 상황은 아닙니다.",
      consumeTurn: true,
      reason: "identity trick ruled out",
      relatedFactIds: ["no_trick_identity"],
    };
  }

  if (includesAny(normalized, heuristics.specialFamily)) {
    return {
      label: "NO",
      message: "아니요. 특수한 가족관계 설정이 필요한 문제는 아닙니다.",
      consumeTurn: true,
      reason: "no special family status",
      relatedFactIds: ["patient_is_her_child"],
    };
  }

  if (includesAny(normalized, heuristics.father)) {
    return {
      label: "NO",
      message: "맞아요, 의사는 아버지가 아닙니다. 하지만 그 사실만으로는 아직 충분하지 않아요.",
      consumeTurn: true,
      reason: "father clue",
      relatedFactIds: ["mother_not_father"],
    };
  }

  if (relatedFactIds.length > 0) {
    return {
      label: "YES",
      message: "그 방향은 단서와 맞닿아 있어요. 조금만 더 구체적으로 좁혀 보세요.",
      consumeTurn: true,
      reason: "matched known fact",
      relatedFactIds,
    };
  }

  return {
    label: "IRRELEVANT",
    message: "핵심과는 조금 거리가 있어요. 의사와 환자의 관계, 그리고 당신의 선입견을 다시 떠올려 보세요.",
    consumeTurn: true,
    reason: "fallback irrelevant",
  };
}

async function judgeWithOpenRouter(context: JudgeContext): Promise<JudgeResult> {
  const openRouter = createOpenRouterClient();
  const response = await openRouter.chat.send({
    chatRequest: {
      messages: [
        {
          role: "system",
          content: buildJudgePrompt(context),
        },
      ],
      model: OPENROUTER_MODEL,
      temperature: 0.2,
    },
  });

  const content = response.choices?.[0]?.message?.content ?? "";
  const rawText = typeof content === "string" ? content : JSON.stringify(content);
  const payload = JSON.parse(extractJsonPayload(rawText)) as Partial<AiJudgeOutput>;

  const label = payload.label;
  const validLabels = new Set(["YES", "NO", "IRRELEVANT", "AMBIGUOUS", "INVALID", "FORBIDDEN"]);
  if (!label || !validLabels.has(label)) {
    throw new Error("Invalid judge label");
  }

  const consumeTurn = !["AMBIGUOUS", "INVALID", "FORBIDDEN"].includes(label);

  return {
    label,
    message:
      typeof payload.message === "string" && payload.message.trim().length > 0
        ? payload.message.trim()
        : buildHeuristicJudgeResult(context).message,
    relatedFactIds: Array.isArray(payload.relatedFactIds)
      ? payload.relatedFactIds.filter((item): item is string => typeof item === "string")
      : undefined,
    reason: typeof payload.reason === "string" ? payload.reason : "openrouter judge",
    consumeTurn,
  };
}

export function createTurtleQuizJudge(): QuizJudge {
  return {
    async judge(context) {
      try {
        return await judgeWithOpenRouter(context);
      } catch (error) {
        if (error instanceof Error) {
          console.warn("Falling back to heuristic turtle quiz judge:", error.message);
        }

        return buildHeuristicJudgeResult(context);
      }
    },
  };
}

export function evaluateSolutionAttempt(
  quiz: TurtleQuiz,
  session: QuizSession,
  attempt: string,
): {
  solved: boolean;
  message: string;
  matchedFactIds: string[];
  session: QuizSession;
} {
  const normalized = normalizeText(attempt);
  const matchedFactIds = findMatchedFactIds(quiz, normalized);

  if (normalized.length < 8) {
    return {
      solved: false,
      message: "추리를 조금 더 문장으로 적어 주세요. 누가 누구인지까지 설명해 보면 좋아요.",
      matchedFactIds,
      session,
    };
  }

  const satisfiedCondition = quiz.solveConditions.find((condition) =>
    condition.requiredFactIds.every((factId) => matchedFactIds.includes(factId)),
  );

  if (satisfiedCondition) {
    return {
      solved: true,
      message: "정답입니다. 핵심은 의사가 환자의 어머니였다는 점이에요.",
      matchedFactIds,
      session: {
        ...session,
        solved: true,
      },
    };
  }

  if (matchedFactIds.includes("doctor_is_mother")) {
    return {
      solved: false,
      message: "거의 다 왔어요. 의사와 환자가 어떤 가족 관계인지까지 함께 적어 보세요.",
      matchedFactIds,
      session,
    };
  }

  const heuristics = getHeuristics(quiz);
  const gentleCues = Array.from(new Set([...heuristics.family, ...heuristics.gender]));

  if (includesAny(normalized, gentleCues)) {
    return {
      solved: false,
      message: "좋은 방향이에요. '의사가 누구인지'를 더 직접적으로 설명하면 정답에 가까워집니다.",
      matchedFactIds,
      session,
    };
  }

  return {
    solved: false,
    message: "아직 핵심 반전까지는 닿지 않았어요. 의사에 대한 선입견과 가족 관계를 함께 생각해 보세요.",
    matchedFactIds,
    session,
  };
}
