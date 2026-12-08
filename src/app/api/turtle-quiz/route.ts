import { NextResponse } from "next/server";
import { getTurtleQuizById } from "@/lib/turtle-quizzes";
import { createTurtleQuizJudge, evaluateSolutionAttempt } from "@/lib/turtle-quiz-judge";
import { restoreQuizSession, TurtleQuizEngine } from "@/lib/turtle-quiz";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AskRequestBody = {
  action: "ask";
  quizId?: string;
  session?: unknown;
  question?: string;
};

type SolveRequestBody = {
  action: "solve";
  quizId?: string;
  session?: unknown;
  attempt?: string;
};

function getQuizOrResponse(quizId?: string) {
  if (!quizId) {
    return NextResponse.json({ error: "quizId is required" }, { status: 400 });
  }

  const quiz = getTurtleQuizById(quizId);
  if (!quiz) {
    return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
  }

  return quiz;
}

/** reason/source는 관리자용이므로 응답에서 제외한다(reason에 진상이 언급될 수 있음). */
function omitInternal<T extends { reason?: string; source?: string }>(value: T): Omit<T, "reason" | "source"> {
  const copy: Partial<T> = { ...value };
  delete copy.reason;
  delete copy.source;
  return copy as Omit<T, "reason" | "source">;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AskRequestBody | SolveRequestBody;
    const quizOrResponse = getQuizOrResponse(body.quizId);

    if (quizOrResponse instanceof NextResponse) {
      return quizOrResponse;
    }

    const quiz = quizOrResponse;
    const session = restoreQuizSession(body.session, quiz.id);

    if (body.action === "ask") {
      const question = typeof body.question === "string" ? body.question : "";
      const engine = new TurtleQuizEngine(createTurtleQuizJudge());
      const { session: nextSession, result } = await engine.ask(quiz, session, question);
      return NextResponse.json({ session: nextSession, result: omitInternal(result) });
    }

    if (body.action === "solve") {
      const attempt = typeof body.attempt === "string" ? body.attempt : "";
      const result = await evaluateSolutionAttempt(quiz, session, attempt);
      return NextResponse.json(omitInternal(result));
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (error) {
    console.error("Turtle quiz route error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to process turtle quiz request",
      },
      { status: 500 },
    );
  }
}
