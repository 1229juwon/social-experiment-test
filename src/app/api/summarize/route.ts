import { randomUUID } from "node:crypto";
import { generateAISummary, resolveTestResult, toTestResult, type TestResult } from "@/lib/ai/summarize";
import { isDatabaseConfigured, sql } from "@/lib/db";
import { rateLimitResponse } from "@/lib/rateLimit";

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
  const limited = rateLimitResponse("summarize", request);
  if (limited) return limited;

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
    // 저장은 부가 기능이다. DB가 없거나 저장에 실패해도 이미 만든 AI 해석은 돌려준다.
    let resultId: string | null = null;
    if (isDatabaseConfigured()) {
      try {
        resultId = await saveTestResult(toTestResult(resolved.experiment, resolved.result), analysis);
      } catch (error) {
        console.error("Result save error:", error);
      }
    }

    return Response.json({ analysis, resultId });
  } catch (error) {
    console.error("Summarization error:", error);
    // 내부 오류(AI 서버·DB) 메시지는 로그에만 남긴다.
    return Response.json(
      { error: "AI 분석을 생성하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}
