import { randomUUID } from "node:crypto";
import { generateAISummary, resolveTestResult, toTestResult, type TestResult } from "@/lib/ai/summarize";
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

    // 클라이언트가 보낸 점수·유형은 신뢰하지 않고 experimentId + 선택으로 서버에서 다시 채점한다.
    const resolved = resolveTestResult((body as { result?: unknown } | null)?.result);

    if (!resolved) {
      return Response.json(
        { error: "A completed test result (experimentId and all selections) is required" },
        { status: 400 }
      );
    }

    const { analysis } = await generateAISummary(resolved.experiment, resolved.result);
    const resultId = await saveTestResult(toTestResult(resolved.experiment, resolved.result), analysis);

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
