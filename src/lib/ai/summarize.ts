import { createOpenRouterClient, OPENROUTER_MODEL } from "./openRouter";
import {
  getAxisLabel,
  getProfileDescription,
  isMoralAxis,
  type MoralAxis,
  type MoralSignal,
} from "@/lib/moralAxis";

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
  consistencyNote: string;
  tension: string;
  philosopher: string;
  reflectionQuestion: string;
}

export interface AIAxisInsight {
  axis: MoralAxis;
  percent: number;           // 0~100, 전체 합산 100
  interpretation: string;
}

export interface AIAnalysis {
  coreDiscovery: AICoreDiscovery;
  detailed: string[];        // 2~4개, 선택 기록 기반
  axisInsights: AIAxisInsight[]; // percent > 0인 축만 포함
  decisionStyle: string;
  recommendation: string;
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
      consistencyNote: "선택 기록을 바탕으로 AI가 일관성을 분석합니다.",
      tension: "",
      philosopher: "",
      reflectionQuestion: "",
    },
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
  const openRouter = createOpenRouterClient();

  const selectionLines = result.selections?.length
    ? result.selections
        .map((item, index) => {
          const signals = item.signals?.length ? ` [키워드: ${item.signals.join(", ")}]` : "";
          return `- ${index + 1}. ${item.questionTitle}\n  - 선택: ${item.choiceTitle}\n  - 근거: ${item.choiceDetail}${signals}`;
        })
        .join("\n")
    : "- (선택 기록 없음)";

  const prompt = `당신은 윤리 딜레마 테스트 결과를 해석하는 분석가입니다.
아래 정보를 바탕으로 선택의 맥락과 패턴을 중심으로 분석하세요. 정적 문구와 일반론은 최소화하세요.

**테스트 유형**: ${result.title}
**테스트 설명**: ${result.description}

**선택 기록**:
${selectionLines}

**성향 분석**:
- 주요 성향: ${getAxisLabel(result.topAxis)}
- 성향 설명: ${getProfileDescription(result.topAxis)}

**점수 분포** (합산 100%):
${result.percentages.map((p) => `- ${p.axis} (${getAxisLabel(p.axis)}): ${p.percent}%`).join("\n")}

분석 시 아래 관점을 적극 활용하세요:
- 간접 개입(레버)과 직접 신체 침해의 선택 차이가 있는가?
- 같은 결과임에도 특정 침해(신체/프라이버시/자원)를 거부한 패턴이 있는가?
- 싱어식 반문: "둘 다 같은 생명을 구하는데 왜 다르게 느껴지나?"
- 왈저식 힌트: 영역(신체/재산/공권력)마다 다른 기준을 적용하고 있지 않은가?
- 선택이 일관적인가, 아니면 특정 영역에서 기준이 달라지는가?

아래 JSON 스키마로만 응답하세요. 유효한 JSON만 반환하고 코드블록·추가 설명은 포함하지 마세요.

{
  "coreDiscovery": {
    "profileName": "핵심 유형명 (예: 맥락적 공리주의자, 경계 설정 원칙주의자)",
    "headline": "한 줄 태그라인 (최대 18자)",
    "summary": "핵심 발견 요약 2~3문장. 반드시 실제 선택 기록에서 도출된 구체적 내용이어야 함",
    "keyFindings": [
      "선택 기록에서 발견한 구체적 패턴 1",
      "선택 기록에서 발견한 구체적 패턴 2",
      "선택 기록에서 발견한 구체적 패턴 3 (선택사항)"
    ],
    "consistencyNote": "선택이 일관적인지, 어떤 지점에서 기준이 달라졌는지 1~2문장. 일관적이라면 그 근거를 서술",
    "tension": "선택들 사이의 내재된 긴장 또는 모순. 없으면 빈 문자열",
    "philosopher": "이 선택 패턴과 가장 가까운 철학자 또는 사상. 없으면 빈 문자열",
    "reflectionQuestion": "이 사람의 패턴을 흔들 수 있는 질문. 없으면 빈 문자열"
  },
  "detailed": [
    "선택 기록 기반 자세한 해석 1 (구체적 문항 언급 권장)",
    "선택 기록 기반 자세한 해석 2",
    "선택 기록 기반 자세한 해석 3 (선택사항)"
  ],
  "axisInsights": [
    { "axis": "축 이름", "percent": 0, "interpretation": "이 점수가 이 사람의 선택에서 의미하는 바" }
  ],
  "decisionStyle": "의사결정 스타일 분석 1~2문장",
  "recommendation": "이 성향을 가진 사람에게 던지는 실질적 조언 1문장"
}

스키마 규칙:
- axis 값은 utilitarian / deontological / virtue / care / autonomy / justice / sanctity 중 해당하는 것만 사용
- axisInsights는 percent > 0인 축만 포함 (모든 항목의 percent 합산 = 100)
- keyFindings / detailed는 2~4개 항목
- 모든 해석은 실제 선택 기록을 근거로 작성할 것. 근거 없는 일반론 금지`;

  const response = await openRouter.chat.send({
    chatRequest: {
      messages: [
        {
          role: "system",
          content: prompt,
        },
      ],
      model: OPENROUTER_MODEL,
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
      consistencyNote:
        typeof rawCore?.consistencyNote === "string" && rawCore.consistencyNote.trim().length > 0
          ? rawCore.consistencyNote.trim()
          : fallback.coreDiscovery.consistencyNote,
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
    };
  }
}
