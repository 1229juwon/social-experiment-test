import { OpenRouter } from "@openrouter/sdk";
import type { MoralAxis, MoralSignal } from "@/lib/trolleyTests";
import { getAxisLabel, getProfileDescription } from "@/lib/trolleyTests";

export interface TestSelection {
  questionId: string;
  questionTitle: string;
  scenario?: string;
  choiceId: string;
  choiceTitle: string;
  choiceDetail: string;
  signals?: MoralSignal[];
}

export interface TestResult {
  experimentId?: string;
  topAxis: MoralAxis;
  percentages: Array<{
    axis: MoralAxis;
    score: number;
    percent: number;
  }>;
  title: string;
  description: string;
  selections?: TestSelection[];
}

export interface AICoreDiscovery {
  profileName: string;
  headline: string;
  summary: string;
  keyFindings: string[];
  tension: string;
  philosopher: string;
  reflectionQuestion: string;
}

export interface AIAnalysis {
  coreDiscovery: AICoreDiscovery;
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
  const profileName = `${getAxisLabel(result.topAxis)} 중심형`;

  return {
    coreDiscovery: {
      profileName,
      headline: "기본 분석",
      summary: getProfileDescription(result.topAxis),
      keyFindings: [
        `${getAxisLabel(result.topAxis)} 기준이 가장 높게 나타났습니다.`,
        "선택 기록을 바탕으로 AI가 핵심 발견을 구성합니다.",
      ],
      tension: "",
      philosopher: "",
      reflectionQuestion: "",
    },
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

  const selectionLines = result.selections?.length
    ? result.selections
        .map((item, index) => {
          const signals = item.signals?.length ? ` [키워드: ${item.signals.join(", ")}]` : "";
          return `- ${index + 1}. ${item.questionTitle}\n  - 선택: ${item.choiceTitle}\n  - 근거: ${item.choiceDetail}${signals}`;
        })
        .join("\n")
    : "- (선택 기록 없음)";

  const prompt = `당신은 윤리 딜레마 테스트 결과를 ‘설득력 있게’ 해석하는 분석가입니다. 아래 점수 분포 + 선택 기록을 바탕으로, 정적 문구를 최소화하고 선택의 맥락/차이를 중심으로 설명해 주세요.

**테스트 유형**: ${result.title}
**테스트 설명**: ${result.description}

**선택 기록**:
${selectionLines}

**성향 분석**:
- 주요 성향: ${getAxisLabel(result.topAxis)}
- 성향 설명: ${getProfileDescription(result.topAxis)}

**점수 분포**:
${result.percentages.map((p) => `- ${p.axis} (${getAxisLabel(p.axis)}): ${p.percent}%`).join("\n")}

참고(가능하면 반영):
- 간접적 개입 vs 직접적 신체 침해의 차이
- 신체/프라이버시/자원에 대한 ‘자율성’ 경계
- 결과가 좋아도 어떤 침해는 거부하는 패턴
- 싱어식 반문: "둘 다 같은 생명을 구하는데 왜 다르게 느껴지나?"
- 왈저식 힌트: 영역(신체/재산/공권력)마다 규칙이 다를 수 있음

아래 JSON 스키마로만 응답해줘. 반드시 유효한 JSON만 반환하고, 코드블록이나 추가 설명은 넣지 마.
{
  "coreDiscovery": {
    "profileName": "핵심 발견 이름(예: 맥락적 공리주의자)",
    "headline": "한 줄 태그라인(최대 18자)",
    "summary": "핵심 발견 요약 2-3문장",
    "keyFindings": ["발견 1", "발견 2", "발견 3"],
    "tension": "내재된 긴장(없으면 빈 문자열)",
    "philosopher": "가까운 철학자/사상(없으면 빈 문자열)",
    "reflectionQuestion": "사용자에게 던질 질문(없으면 빈 문자열)"
  },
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
- coreDiscovery.keyFindings/detailed는 2~4개 항목
- coreDiscovery.tension/philosopher/reflectionQuestion는 없으면 빈 문자열`;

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

  const fallback = buildFallbackAnalysis(result);

  try {
    const payload = JSON.parse(extractJsonPayload(rawText)) as Partial<AIAnalysis>;

    const rawCore = payload.coreDiscovery as Partial<AICoreDiscovery> | undefined;
    const coreDiscovery: AICoreDiscovery = {
      profileName:
        typeof rawCore?.profileName === "string" && rawCore.profileName.trim().length > 0
          ? rawCore.profileName.trim()
          : fallback.coreDiscovery.profileName,
      headline:
        typeof rawCore?.headline === "string" && rawCore.headline.trim().length > 0
          ? rawCore.headline.trim()
          : fallback.coreDiscovery.headline,
      summary:
        typeof rawCore?.summary === "string" && rawCore.summary.trim().length > 0
          ? rawCore.summary.trim()
          : fallback.coreDiscovery.summary,
      keyFindings: Array.isArray(rawCore?.keyFindings)
        ? rawCore.keyFindings
            .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
            .map((item) => item.trim())
            .slice(0, 4)
        : fallback.coreDiscovery.keyFindings,
      tension: typeof rawCore?.tension === "string" ? rawCore.tension.trim() : "",
      philosopher: typeof rawCore?.philosopher === "string" ? rawCore.philosopher.trim() : "",
      reflectionQuestion:
        typeof rawCore?.reflectionQuestion === "string" ? rawCore.reflectionQuestion.trim() : "",
    };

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
      coreDiscovery,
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
    const trimmed = rawText.trim();
    return {
      ...fallback,
      coreDiscovery: {
        ...fallback.coreDiscovery,
        summary: trimmed.length > 0 ? trimmed : fallback.coreDiscovery.summary,
      },
      summary: trimmed.length > 0 ? trimmed : fallback.summary,
    };
  }
}
