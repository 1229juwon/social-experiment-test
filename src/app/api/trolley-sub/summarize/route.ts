import { generateTrolleySubSummary } from "@/lib/ai/summarizeTrolleySub";
import type { TrolleySubAnswerMap } from "@/lib/trolleyTestSub";

export async function POST(request: Request) {
  try {
    const { answers } = (await request.json()) as { answers?: TrolleySubAnswerMap };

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
