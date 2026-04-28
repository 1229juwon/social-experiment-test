export type MoralAxis = "utilitarian" | "deontological" | "duty";

export type MoralSignal =
  | "intervene"
  | "non-intervention"
  | "indirect-intervention"
  | "direct-force"
  | "bodily-violation"
  | "bodily-autonomy"
  | "privacy-rights"
  | "security-first"
  | "resource-autonomy"
  | "aid-others"
  | "outcome-first";

export function isMoralAxis(value: unknown): value is MoralAxis {
  return value === "utilitarian" || value === "deontological" || value === "duty";
}

export function getAxisLabel(axis: MoralAxis) {
  const labels: Record<MoralAxis, string> = {
    utilitarian: "결과 최적화",
    deontological: "원칙 준수",
    duty: "책임·관계",
  };

  return labels[axis];
}

export function getProfileDescription(axis: MoralAxis) {
  const descriptions: Record<MoralAxis, string> = {
    utilitarian:
      "피해 총량(또는 효율)을 줄이는 방향으로 결정을 내리는 편입니다. 불편한 선택이더라도 기대 결과를 계산해 ‘더 많은 사람을 살리는’ 쪽을 우선합니다.",
    deontological:
      "행위 자체의 옳고 그름과 금지 규칙을 중시하는 편입니다. 누군가를 수단으로 삼거나 직접 해를 가하는 선택을 피하려는 경향이 있습니다.",
    duty:
      "역할, 관계, 절차에서 생기는 의무와 설명 책임을 중요하게 봅니다. 단기 결과뿐 아니라 책임 구조와 신뢰를 고려해 결정하는 편입니다.",
  };

  return descriptions[axis];
}
