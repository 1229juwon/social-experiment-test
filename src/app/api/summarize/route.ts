import { generateAISummary, type TestResult } from "@/lib/ai/summarize";

export async function POST(request: Request) {
  try {
    const { result } = await request.json() as { result: TestResult };

    if (!result) {
      return Response.json(
        { error: "Test result is required" },
        { status: 400 }
      );
    }

    const analysis = await generateAISummary(result);

    return Response.json({ analysis });
  } catch (error) {
    console.error("Summarization error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate summary",
      },
      { status: 500 }
    );
  }
}
