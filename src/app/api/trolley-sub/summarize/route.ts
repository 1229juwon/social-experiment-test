import { generateTrolleySubSummary } from "@/lib/ai/summarizeTrolleySub";
import type { TrolleySubAnswerMap } from "@/lib/trolleyTestSub";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = (await request.json()) as unknown;
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const answers = (body as { answers?: TrolleySubAnswerMap } | null)?.answers;

    if (!answers) {
      return Response.json(
        { error: "answers is required" },
        { status: 400 },
      );
    }

    const { analysisText } = await generateTrolleySubSummary(answers);

    return Response.json({ analysisText });
  } catch (error) {
    console.error("Trolley-sub summarization error:", error);

    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate summary",
      },
      { status: 500 },
    );
  }
}
