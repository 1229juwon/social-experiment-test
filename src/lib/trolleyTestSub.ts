import trolleyTestSubRaw from "./trolleyTest_sub.json";

export const trolleyTestSubData = trolleyTestSubRaw;

export type EthicalProfileId = keyof typeof trolleyTestSubData.ethical_profiles;
export type TrolleySubScenario = (typeof trolleyTestSubData.scenarios)[number];
export type TrolleySubChoice = TrolleySubScenario["choices"][number];

export type TrolleySubAnswerMap = Record<string, string>;

export type TrolleySubSelection = {
  scenarioId: string;
  scenarioTitle: string;
  scenarioDescription: string;
  choiceId: string;
  choiceText: string;
  outcome: string | null;
  ethicalTags: EthicalProfileId[];
};

export type TrolleySubScoreItem = {
  id: EthicalProfileId;
  name_ko: string;
  count: number;
  percent: number;
};

export type TrolleySubResult = {
  selections: TrolleySubSelection[];
  scores: Record<EthicalProfileId, number>;
  totalTagCount: number;
  breakdown: TrolleySubScoreItem[];
  top: TrolleySubScoreItem | null;
  second: TrolleySubScoreItem | null;
  classification: "dominant" | "mixed";
};

function getEthicalProfileIds(): EthicalProfileId[] {
  return Object.keys(trolleyTestSubData.ethical_profiles) as EthicalProfileId[];
}

function createEmptyScores(): Record<EthicalProfileId, number> {
  const ids = getEthicalProfileIds();
  return Object.fromEntries(ids.map((id) => [id, 0])) as Record<EthicalProfileId, number>;
}

function isEthicalProfileId(value: unknown): value is EthicalProfileId {
  return typeof value === "string" && value in trolleyTestSubData.ethical_profiles;
}

export function computeTrolleySubResult(answers: TrolleySubAnswerMap): TrolleySubResult {
  const scores = createEmptyScores();
  const selections: TrolleySubSelection[] = [];

  for (const scenario of trolleyTestSubData.scenarios) {
    const selectedChoiceId = answers[scenario.id];
    if (!selectedChoiceId) continue;

    const choice = scenario.choices.find((item) => item.id === selectedChoiceId);
    if (!choice) continue;

    const ethicalTags = (choice.ethical_tags ?? []).filter(isEthicalProfileId);

    for (const tag of ethicalTags) {
      scores[tag] += 1;
    }

    selections.push({
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      scenarioDescription: scenario.description,
      choiceId: choice.id,
      choiceText: choice.text,
      outcome: typeof choice.outcome === "string" ? choice.outcome : null,
      ethicalTags,
    });
  }

  const ids = getEthicalProfileIds();
  const totalTagCount = ids.reduce((sum, id) => sum + scores[id], 0);

  const breakdown: TrolleySubScoreItem[] = ids.map((id) => {
    const count = scores[id];
    const percentFloat = totalTagCount === 0 ? 0 : (count / totalTagCount) * 100;

    return {
      id,
      name_ko: trolleyTestSubData.ethical_profiles[id].name_ko,
      count,
      percent: Math.round(percentFloat),
    };
  });

  const sorted = [...breakdown].sort((a, b) => b.count - a.count || b.percent - a.percent);
  const top = sorted[0] ?? null;
  const second = sorted[1] ?? null;

  const topPercentFloat =
    top && totalTagCount > 0 ? (top.count / totalTagCount) * 100 : 0;
  const classification: TrolleySubResult["classification"] =
    topPercentFloat >= 40 ? "dominant" : "mixed";

  return {
    selections,
    scores,
    totalTagCount,
    breakdown,
    top,
    second,
    classification,
  };
}

export function formatTrolleySubChoicesSummary(result: TrolleySubResult): string {
  if (result.selections.length === 0) return "- (선택 기록 없음)";

  return result.selections
    .map((selection, index) => {
      const tags = selection.ethicalTags.length ? selection.ethicalTags.join(", ") : "(없음)";
      const outcomeLine = selection.outcome ? `  - 결과: ${selection.outcome}` : "";

      return [
        `- ${index + 1}. ${selection.scenarioTitle} (${selection.scenarioId})`,
        `  - 선택: ${selection.choiceText}`,
        outcomeLine,
        `  - 태그: ${tags}`,
      ]
        .filter((line) => line.length > 0)
        .join("\n");
    })
    .join("\n");
}

export function formatTrolleySubScoreSummary(result: TrolleySubResult): string {
  const answeredCount = result.selections.length;

  const sorted = [...result.breakdown].sort((a, b) => b.count - a.count || b.percent - a.percent);
  const top = sorted[0];
  const secondaryCandidates = sorted.filter((item) => item.percent >= 20 && item.percent < 40);
  const secondary = secondaryCandidates[0];

  const thresholdLine =
    result.classification === "dominant"
      ? `- 판정: 주요 성향(>=40%) = ${top?.id ?? ""}`
      : "- 판정: 혼합형(어느 성향도 40% 이상이 아님)";

  const secondaryLine = secondary
    ? `- 보조 성향(20~39%): ${secondary.id}`
    : "- 보조 성향(20~39%): (없음)";

  return [
    `- 응답 문항 수: ${answeredCount}`,
    `- 태그 점수 합계: ${result.totalTagCount}`,
    ...sorted.map((item) => `- ${item.id} (${item.name_ko}): ${item.count} (${item.percent}%)`),
    thresholdLine,
    secondaryLine,
  ].join("\n");
}

export function buildTrolleySubPrompt(result: TrolleySubResult) {
  const template = trolleyTestSubData.ai_prompt_template;
  const choicesSummary = formatTrolleySubChoicesSummary(result);
  const scoreSummary = formatTrolleySubScoreSummary(result);

  const userPrompt = template.user_prompt_template
    .replace("{choices_summary}", choicesSummary)
    .replace("{score_summary}", scoreSummary);

  return {
    systemPrompt: template.system_prompt,
    userPrompt,
  };
}
