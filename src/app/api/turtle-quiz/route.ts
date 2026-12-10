import { NextResponse } from "next/server";
import { getTurtleQuizById } from "@/lib/turtle-quizzes";
import { createTurtleQuizJudge, evaluateSolutionAttempt } from "@/lib/turtle-quiz-judge";
import { restoreQuizSession, TurtleQuizEngine, type TurtleQuiz } from "@/lib/turtle-quiz";
import { rateLimitResponse } from "@/lib/rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RequestBody = {
  action?: "ask" | "solve" | "hint" | "reveal";
  quizId?: string;
  session?: unknown;
  question?: string;
  attempt?: string;
};

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getQuizOrResponse(quizId?: string): TurtleQuiz | NextResponse {
  if (!quizId) {
    return errorResponse("quizId is required", 400);
  }

  const quiz = getTurtleQuizById(quizId);
  if (!quiz) {
    return errorResponse("Quiz not found", 404);
  }

  return quiz;
}

/**
 * 관리자용·스포일러성 필드를 응답에서 제외한다.
 * - reason: AI 판정 근거. 진상이 언급될 수 있음
 * - source: 판정 주체(모니터링용)
 * - relatedFactIds / matchedFactIds: "doctor_is_mother"처럼 id 자체가 정답을 드러냄
 */
function toPublic<T extends object>(value: T) {
  const copy: Record<string, unknown> = { ...(value as Record<string, unknown>) };
  for (const key of ["reason", "source", "relatedFactIds", "matchedFactIds"]) {
    delete copy[key];
  }
  return copy;
}

export async function POST(request: Request) {
  let body: RequestBody;
  try {
    body = (await request.json()) as RequestBody;
  } catch {
    return errorResponse("Invalid JSON body", 400);
  }

  // AI를 호출하는 액션만 제한한다(힌트·포기는 AI를 쓰지 않음).
  if (body.action === "ask" || body.action === "solve") {
    const limited = rateLimitResponse("turtle-quiz", request);
    if (limited) return limited;
  }

  try {
    const quizOrResponse = getQuizOrResponse(body.quizId);
    if (quizOrResponse instanceof NextResponse) {
      return quizOrResponse;
    }

    const quiz = quizOrResponse;
    const session = restoreQuizSession(body.session, quiz.id);
    const engine = new TurtleQuizEngine(createTurtleQuizJudge());

    switch (body.action) {
      case "ask": {
        const question = typeof body.question === "string" ? body.question : "";
        const { session: nextSession, result } = await engine.ask(quiz, session, question);
        return NextResponse.json({ session: nextSession, result: toPublic(result) });
      }

      case "solve": {
        const attempt = typeof body.attempt === "string" ? body.attempt : "";
        const result = await evaluateSolutionAttempt(quiz, session, attempt);
        return NextResponse.json({
          ...toPublic(result),
          // 해설은 맞혔을 때만 함께 보낸다
          ...(result.solved ? { solution: quiz.solution } : {}),
        });
      }

      case "hint": {
        const { session: nextSession, hint } = engine.getHint(quiz, session);
        return NextResponse.json({ session: nextSession, hint });
      }

      case "reveal": {
        // '포기' 버튼. 진상은 이 요청에만 응답한다(클라이언트 번들에는 포함하지 않음).
        return NextResponse.json({ solution: quiz.solution });
      }

      default:
        return errorResponse("Unsupported action", 400);
    }
  } catch (error) {
    // 내부 오류 메시지는 로그에만 남기고 사용자에게는 일반 문구를 보낸다.
    console.error("Turtle quiz route error:", error);
    return errorResponse("요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.", 500);
  }
}
