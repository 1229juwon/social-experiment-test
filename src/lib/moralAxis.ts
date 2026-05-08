// ─────────────────────────────────────────────────
// 도덕 축 (MoralAxis)
// ─────────────────────────────────────────────────
export type MoralAxis =
  | "utilitarian"    // 최대 다수의 최대 행복 — 결과와 전체 이익을 기준으로 판단
  | "deontological"  // 결과와 무관하게 규칙과 의무를 따르는 것이 옳다고 판단
  | "virtue"         // 행위자의 품성과 덕목(용기, 정직, 절제)을 기준으로 판단
  | "care"           // 관계와 맥락 속에서 타인에 대한 배려와 책임을 우선시
  | "autonomy"       // 개인의 선택과 자기결정권을 최고 가치로 존중
  | "justice"        // 공정한 절차와 평등한 대우가 도덕의 핵심이라고 판단
  | "sanctity";      // 생명·자연·신성한 것을 침해하지 않는 것을 중시
 
// ─────────────────────────────────────────────────
// 도덕 시그널 (MoralSignal)
// ─────────────────────────────────────────────────
export type MoralSignal =
  | "intervene"              // 적극적으로 개입을 선택함
  | "non-intervention"       // 개입을 거부하거나 현 상태를 유지
  | "indirect-intervention"  // 레버 같은 간접적 수단으로 개입
  | "direct-force"           // 직접 신체적 행위로 개입
  | "outcome-first"          // 결과·피해 총량을 최우선 기준으로 삼음
  | "rule-following"         // 규칙·절차를 지키는 것을 우선
  | "rule-breaking"          // 더 큰 선을 위해 규칙을 어기는 선택
  | "bodily-autonomy"        // 신체적 자율성과 불가침을 중시
  | "bodily-violation"       // 신체 침해를 수단으로 허용
  | "self-sacrifice"         // 자신의 위험을 감수하는 이타적 선택
  | "self-preservation"      // 자기 보존을 우선하는 선택
  | "relational-duty"        // 가까운 관계에서 오는 의무를 우선
  | "impartial"              // 관계 없이 모두를 동등하게 취급
  | "transparency"           // 공개성·설명 책임을 중시
  | "efficiency"             // 신속함·효율을 우선
  | "individual-accountability" // 개인에게 책임을 귀속시킴
  | "systemic-fix"           // 제도·구조 개선으로 문제를 해결
  | "equity-first"           // 취약계층·형평성을 우선
  | "security-first"         // 사회적 안전을 최우선으로 삼음
  | "privacy-rights"         // 프라이버시를 기본권으로 수호
  | "resource-autonomy"      // 자원 사용에 대한 개인 결정권 우선
  | "aid-others"             // 타인을 돕는 것을 당연한 의무로 여김
  | "risk-calculation"       // 불확실한 상황에서도 기댓값으로 판단
  | "uncertainty-averse";    // 불확실한 상황에서 개입 자체를 회피

export function isMoralAxis(value: unknown): value is MoralAxis {
  return (
    value === "utilitarian" ||
    value === "deontological" ||
    value === "virtue" ||
    value === "care" ||
    value === "autonomy" ||
    value === "justice" ||
    value === "sanctity"
  );
}

export function getAxisLabel(axis: MoralAxis) {
  const labels: Record<MoralAxis, string> = {
    utilitarian: "공리주의적 사고",
    deontological: "의무론적 사고",
    virtue: "덕 윤리",
    care: "배려 윤리",
    autonomy: "자율성 중시",
    justice: "정의 윤리",
    sanctity: "성스러움 윤리"
  };

  return labels[axis];
}

export function getProfileDescription(axis: MoralAxis) {
  const descriptions: Record<MoralAxis, string> = {
    utilitarian:
      "결과와 전체 이익을 기준으로 판단합니다. 선택의 옳고 그름을 개인의 의도보다 전체 피해와 효용의 변화로 계산하는 편입니다.",
    deontological:
      "결과와 무관하게 규칙과 의무를 따르는 것이 옳다고 봅니다. 어떤 행위는 금지되어 있으며, 사람을 수단으로 삼지 않는 기준을 중시합니다.",
    virtue:
      "행위자의 품성과 덕목을 기준으로 판단합니다. 용기, 정직, 절제처럼 좋은 습관과 성격이 도덕적 선택의 핵심이라고 봅니다.",
    care:
      "관계와 맥락 속에서 타인에 대한 배려와 책임을 우선시합니다. 추상적 원칙보다 구체적인 사람의 취약함과 돌봄의 필요를 더 크게 봅니다.",
    autonomy:
      "개인의 선택과 자기결정권을 가장 중요한 가치로 존중합니다. 타인의 간섭을 줄이고 당사자가 스스로 결정할 여지를 남겨두려 합니다.",
    justice:
      "공정한 절차와 평등한 대우를 도덕의 핵심으로 봅니다. 누구에게나 같은 규칙이 적용되는지, 불공정한 특권이 없는지를 먼저 살핍니다.",
    sanctity:
      "생명, 자연, 신성한 것에 대한 침해를 강하게 경계합니다. 아무리 유익해 보여도 넘지 말아야 할 경계와 보존해야 할 가치를 중요하게 여깁니다.",
  };

  return descriptions[axis];
}
