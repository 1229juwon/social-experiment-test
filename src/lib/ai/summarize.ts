import { OpenRouter } from "@openrouter/sdk";
import type { MoralAxis } from "@/lib/trolleyTests";
import { getAxisLabel, getProfileDescription } from "@/lib/trolleyTests";

export interface TestResult {
  topAxis: MoralAxis;
  percentages: Array<{
    axis: MoralAxis;
    score: number;
    percent: number;
  }>;
  title: string;
  description: string;
}

export interface AIAnalysis {
  summary: string;
  detailed: string[];
  axisInsights: Array<{
    axis: MoralAxis;
    percent: number;
    interpretation: string;
  }>;
  decisionStyle: string;
  recommendation: string;
}

function isMoralAxis(value: unknown): value is MoralAxis {
  return value === "utilitarian" || value === "deontological" || value === "duty";
}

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

  return content;
}

function buildFallbackAnalysis(result: TestResult): AIAnalysis {
  return {
    summary: getProfileDescription(result.topAxis),
    detailed: [
      `${getAxisLabel(result.topAxis)} 성향이 가장 높게 나타났습니다.`,
      "상황별 딜레마에서 선택 기준이 일관적으로 드러났습니다.",
    ],
    axisInsights: result.percentages.map((item) => ({
      axis: item.axis,
      percent: item.percent,
      interpretation: `${getAxisLabel(item.axis)} 관점이 ${item.percent}% 수준으로 반영되었습니다.`,
    })),
    decisionStyle: getProfileDescription(result.topAxis),
    recommendation: "비슷한 유형과 상반된 유형 테스트를 함께 진행해 판단 패턴을 비교해 보세요.",
  };
}

export async function generateAISummary(result: TestResult): Promise<AIAnalysis> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OpenRouter API key not configured");
  }

  const openRouter = new OpenRouter({
    httpReferer: "https://social-experiment-test.vercel.app",
    appTitle: "TrolleyTests",
    apiKey: apiKey,
  });

  const prompt = `다음 트롤리 딜레마 테스트 결과를 분석하고 간결하게 요약해줘. 마크다운 포맷으로 작성하되, 최대 3-4문장으로 제한해줘.

**테스트 유형**: ${result.title}
**테스트 설명**: ${result.description}

**성향 분석**:
- 주요 성향: ${getAxisLabel(result.topAxis)}
- 성향 설명: ${getProfileDescription(result.topAxis)}

**점수 분포**:
${result.percentages.map((p) => `- ${p.axis} (${getAxisLabel(p.axis)}): ${p.percent}%`).join("\n")}

아래 JSON 스키마로만 응답해줘. 반드시 유효한 JSON만 반환하고, 코드블록이나 추가 설명은 넣지 마.
{
  "summary": "핵심 요약 2-3문장",
  "detailed": ["자세한 해석 1", "자세한 해석 2", "자세한 해석 3"],
  "axisInsights": [
    {"axis":"utilitarian","percent":0,"interpretation":"..."},
    {"axis":"deontological","percent":0,"interpretation":"..."},
    {"axis":"duty","percent":0,"interpretation":"..."}
  ],
  "decisionStyle": "의사결정 스타일 분석 1-2문장",
  "recommendation": "실행 가능한 조언 1문장"
}

중요 규칙:
- axis는 utilitarian/deontological/duty 중 하나만 사용
- percent는 각 축별 정수(0~100)
- detailed는 2~4개 항목`;

  const response = await openRouter.chat.send({
    chatRequest: {
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      model: "openrouter/free",
      temperature: 0.4,
    },
  });

  const content = response.choices?.[0]?.message?.content ?? "";
  const rawText = typeof content === "string" ? content : JSON.stringify(content);

  try {
    const payload = JSON.parse(extractJsonPayload(rawText)) as Partial<AIAnalysis>;

    const axisInsights = Array.isArray(payload.axisInsights)
      ? payload.axisInsights
          .filter((item): item is AIAnalysis["axisInsights"][number] => isMoralAxis(item?.axis))
          .map((item) => ({
            axis: item.axis,
            percent: Number.isFinite(item.percent) ? Math.max(0, Math.min(100, Math.round(item.percent))) : 0,
            interpretation: typeof item.interpretation === "string" ? item.interpretation : "",
          }))
      : [];

    const insightByAxis = new Map(axisInsights.map((item) => [item.axis, item]));
    const normalizedAxisInsights = result.percentages.map((item) => {
      const aiItem = insightByAxis.get(item.axis);
      return {
        axis: item.axis,
        percent: aiItem ? aiItem.percent : item.percent,
        interpretation:
          aiItem?.interpretation && aiItem.interpretation.length > 0
            ? aiItem.interpretation
            : `${getAxisLabel(item.axis)} 관점이 ${aiItem ? aiItem.percent : item.percent}% 수준으로 반영되었습니다.`,
      };
    });

    return {
      summary: typeof payload.summary === "string" && payload.summary.trim().length > 0
        ? payload.summary.trim()
        : getProfileDescription(result.topAxis),
      detailed: Array.isArray(payload.detailed)
        ? payload.detailed.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 4)
        : [],
      axisInsights: normalizedAxisInsights,
      decisionStyle:
        typeof payload.decisionStyle === "string" && payload.decisionStyle.trim().length > 0
          ? payload.decisionStyle.trim()
          : getProfileDescription(result.topAxis),
      recommendation:
        typeof payload.recommendation === "string" && payload.recommendation.trim().length > 0
          ? payload.recommendation.trim()
          : "상반된 유형의 딜레마를 추가로 테스트해 판단 기준의 일관성을 점검해 보세요.",
    };
  } catch {
    return {
      ...buildFallbackAnalysis(result),
      summary: rawText.trim().length > 0 ? rawText.trim() : getProfileDescription(result.topAxis),
    };
  }
}
