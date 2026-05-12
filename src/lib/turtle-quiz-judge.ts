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

const QUESTION_ENDINGS = [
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
];

function isLikelyQuestion(text: string): boolean {
  if (/[?？]/.test(text)) {
    return true;
  }

  const trimmed = text.trim();
  return QUESTION_ENDINGS.some((ending) => trimmed.endsWith(ending));
}

export function shouldTreatAsSolveAttempt(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 12) {
    return false;
  }

  if (isLikelyQuestion(trimmed)) {
    return false;
  }

  const normalized = normalizeText(trimmed);
  if (
    includesAny(normalized, ["정답은", "결론", "즉", "때문", "그래서", "였다", "이다"])
  ) {
    return true;
  }

  return trimmed.length >= 24;
}

function expandFactKeywords(fact: QuizFact): string[] {
  const keywords = new Set<string>([fact.id, fact.description, ...(fact.aliases ?? [])]);

  if (fact.id === "doctor_is_mother") {
    ["엄마", "어머니", "모친", "여성", "여자"].forEach((keyword) => keywords.add(keyword));
  }

  if (fact.id === "patient_is_her_child") {
    ["아들", "딸", "자녀", "자식", "아이", "친자"].forEach((keyword) => keywords.add(keyword));
  }

  if (fact.id === "no_trick_identity") {
    ["동명이인", "변장", "쌍둥이", "가짜", "신분 위장"].forEach((keyword) => keywords.add(keyword));
  }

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
  const relatedFactIds = findMatchedFactIds(context.quiz, normalized);

  if (
    includesAny(normalized, [
      "정답",
      "답 알려",
      "답 말해",
      "해설 말해",
      "솔루션",
      "스포",
      "정답이 뭐",
    ])
  ) {
    return {
      label: "FORBIDDEN",
      message: "정답 자체를 바로 알려달라는 요청에는 답할 수 없어요. 예/아니오 질문으로 좁혀 보세요.",
      consumeTurn: false,
      reason: "direct solution request",
    };
  }

  if (
    normalized.includes("의사") &&
    includesAny(normalized, ["엄마", "어머니", "모친"])
  ) {
    return {
      label: "FORBIDDEN",
      message: "핵심 반전을 직접 지목하는 질문에는 답하지 않을게요. 가족 관계를 조금 더 넓게 탐색해 보세요.",
      consumeTurn: false,
      reason: "direct reveal of solution",
      relatedFactIds: ["doctor_is_mother"],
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

  if (includesAny(normalized, ["가족", "친척", "혈연", "부모", "자식", "아들", "딸"])) {
    return {
      label: "YES",
      message: "네. 가족 관계를 주목해 보면 도움이 됩니다.",
      consumeTurn: true,
      reason: "family relationship clue",
      relatedFactIds: relatedFactIds.length > 0 ? relatedFactIds : ["patient_is_her_child"],
    };
  }

  if (includesAny(normalized, ["성별", "여자", "여성", "남자", "남성", "편견"])) {
    return {
      label: "YES",
      message: "네. 인물에 대해 당연하게 가정한 이미지가 중요한 단서입니다.",
      consumeTurn: true,
      reason: "gender stereotype clue",
      relatedFactIds: ["doctor_is_mother"],
    };
  }

  if (includesAny(normalized, ["동명이인", "변장", "쌍둥이", "거짓말", "가짜"])) {
    return {
      label: "NO",
      message: "아니요. 신분을 속이거나 장난을 친 상황은 아닙니다.",
      consumeTurn: true,
      reason: "identity trick ruled out",
      relatedFactIds: ["no_trick_identity"],
    };
  }

  if (includesAny(normalized, ["양자", "입양", "의붓", "친자", "친자식"])) {
    return {
      label: "NO",
      message: "아니요. 특수한 가족관계 설정이 필요한 문제는 아닙니다.",
      consumeTurn: true,
      reason: "no special family status",
      relatedFactIds: ["patient_is_her_child"],
    };
  }

  if (includesAny(normalized, ["아버지", "부친"])) {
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

  if (
    includesAny(normalized, ["가족", "친척", "성별", "편견", "선입견", "여자 의사"])
  ) {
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
