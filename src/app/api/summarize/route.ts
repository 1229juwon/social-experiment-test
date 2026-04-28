import { randomUUID } from "node:crypto";
import { generateAISummary, type TestResult } from "@/lib/ai/summarize";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function saveTestResult(result: TestResult, analysis: unknown) {
  const id = randomUUID();

  await sql`
    INSERT INTO neondb.test_results (
      id,
      top_axis,
      percentages,
      title,
      description,
      analysis
    ) VALUES (
      ${id},
      ${result.topAxis},
      ${JSON.stringify(result.percentages)}::jsonb,
      ${result.title},
      ${result.description},
      ${JSON.stringify(analysis)}::jsonb
    )
  `;

  return id;
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = (await request.json()) as unknown;
    } catch {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const result = (body as { result?: TestResult } | null)?.result;

    if (!result) {
      return Response.json(
        { error: "Test result is required" },
        { status: 400 }
      );
    }

    const analysis = await generateAISummary(result);
    const resultId = await saveTestResult(result, analysis);

    return Response.json({ analysis, resultId });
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
