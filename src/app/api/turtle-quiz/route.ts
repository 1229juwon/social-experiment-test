import { NextResponse } from "next/server";
import { getTurtleQuizById } from "@/lib/turtle-quizzes";
import {
  createTurtleQuizJudge,
  evaluateSolutionAttempt,
  shouldTreatAsSolveAttempt,
} from "@/lib/turtle-quiz-judge";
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
      const question = typeof body.question === "string" ? body.question.trim() : "";

      if (shouldTreatAsSolveAttempt(question, quiz)) {
        const solveResult = evaluateSolutionAttempt(quiz, session, question);

        return NextResponse.json({
          session: solveResult.session,
          result: {
            label: solveResult.solved ? "YES" : "AMBIGUOUS",
            message: solveResult.message,
            relatedFactIds: solveResult.matchedFactIds,
          },
          treatedAsSolve: true,
          solved: solveResult.solved,
        });
      }

      const engine = new TurtleQuizEngine(createTurtleQuizJudge());
      const result = await engine.ask(quiz, session, question);
      return NextResponse.json(result);
    }

    if (body.action === "solve") {
      const attempt = typeof body.attempt === "string" ? body.attempt : "";
      const result = evaluateSolutionAttempt(quiz, session, attempt);
      return NextResponse.json(result);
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
