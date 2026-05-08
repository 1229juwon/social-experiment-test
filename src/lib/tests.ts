import type { MoralAxis, MoralSignal } from "./moralAxis";

export type { MoralAxis, MoralSignal } from "./moralAxis";
export { getAxisLabel, getProfileDescription, isMoralAxis } from "./moralAxis";

export type Choice = {
  id: string;
  title: string;
  detail: string;
  scores: Partial<Record<MoralAxis, number>>;  // -2 ~ +2 같은 가중치
  signals?: MoralSignal[];
};

export type Question = {
  id: string;
  title: string;
  scenario: string;
  choices: Choice[];  // 2개 고정이 아닐 수도 있으니 배열로
};

export type Experiment = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  questions: Question[];
  resultMapping: ResultMapping[]; // 점수 → 유형 매핑 규칙
};

// 결과 유형 정의
export type PersonalityType = {
  id: string;
  label: string;
  description: string;
};

export type ResultMapping = {
  personalityTypeId: string;
  /** 해당 축의 누적 점수 범위 조건 (모두 충족 시 매핑) */
  condition: Partial<Record<MoralAxis, { min?: number; max?: number }>>;
};

// ─────────────────────────────────────────────────
// 결과 유형 정의
// ─────────────────────────────────────────────────
export const personalityTypes: PersonalityType[] = [
  {
    id: "cold-utilitarian",
    label: "냉철한 공리주의자",
    description:
      "감정보다 숫자를 믿습니다. 최선의 결과를 위해서라면 불편한 선택도 망설이지 않아요.",
  },
  {
    id: "firm-deontologist",
    label: "원칙의 수호자",
    description:
      "결과가 어떻든 해서는 안 될 일이 있다고 믿습니다. 규칙은 예외 없이 지켜야 한다는 신념을 가졌어요.",
  },
  {
    id: "virtue-idealist",
    label: "덕목 지향 이상주의자",
    description:
      "어떤 행동을 하느냐보다 어떤 사람으로서 행동하느냐를 중시합니다. 용기와 정직이 판단의 중심이에요.",
  },
  {
    id: "relational-carer",
    label: "관계 중심적 배려자",
    description:
      "추상적인 원칙보다 눈앞의 사람이 먼저입니다. 관계와 맥락 속에서 옳고 그름을 판단해요.",
  },
  {
    id: "autonomy-guardian",
    label: "자율성 수호자",
    description:
      "타인이든 나 자신이든, 선택할 권리는 침해될 수 없습니다. 개인의 자기결정권을 가장 중요하게 여겨요.",
  },
  {
    id: "justice-seeker",
    label: "정의 추구자",
    description:
      "과정이 공정해야 결과도 정당합니다. 절차적 평등과 사회적 약자 보호를 도덕의 기준으로 삼아요.",
  },
  {
    id: "pragmatic-hybrid",
    label: "실용적 혼합주의자",
    description:
      "어느 한 원칙에 고집하지 않습니다. 상황과 맥락에 따라 여러 도덕 기준을 유연하게 적용해요.",
  },
];

// ─────────────────────────────────────────────────
// 실험 데이터
// ─────────────────────────────────────────────────
export const experiments: Experiment[] = [
  // ──────────────────────────────────────────────
  // 1. 고전 선로 딜레마
  // ──────────────────────────────────────────────
  {
    id: "classic-track",
    title: "고전 선로 딜레마",
    subtitle: "결과·원칙·절차가 충돌하는 순간",
    description:
      "가장 익숙한 선로 딜레마를 현실적 제약(시간, 규정, 정보 부족)과 함께 재구성했습니다. 피해 최소화(결과), 직접 가해 회피(원칙), 역할·절차(책임) 중 무엇을 우선하는지 드러납니다.",
    tags: ["고전형", "즉시 판단", "관제/선로"],
    questions: [
      {
        id: "track-1",
        title: "레버를 당겨 선로를 바꿀까",
        scenario:
          "당신은 선로 옆 제어함 앞에 있습니다. 브레이크가 고장 난 전차가 작업자 5명이 있는 선로로 돌진합니다. 지금 레버를 당기면 전차는 옆 선로로 전환되지만, 그곳에는 1명이 있습니다. 몇 초 안에 결정해야 합니다.",
        choices: [
          {
            id: "switch",
            title: "레버를 당겨 전환한다",
            detail:
              "한 명의 피해를 감수하더라도 총 피해를 줄이기 위해 적극 개입한다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "indirect-intervention", "outcome-first"],
          },
          {
            id: "stay",
            title: "레버를 당기지 않는다",
            detail:
              "직접적으로 누군가를 해치는 선택은 하지 않겠다는 원칙을 지킨다.",
            scores: { deontological: 3, sanctity: 2 },
            signals: ["non-intervention"],
          },
        ],
      },
      {
        id: "track-2",
        title: "승인 없는 비상정지",
        scenario:
          "관제실에는 해당 구간 전원을 차단해 전차를 즉시 멈추는 비상 버튼이 있습니다. 다만 규정상 상급자 승인 없이 차단하면 징계와 장시간 점검이 뒤따릅니다. 승인 절차에는 시간이 걸리고, 그동안 작업자 3명이 다칠 수 있습니다.",
        choices: [
          {
            id: "break-rule",
            title: "승인 없이 비상 버튼을 누른다",
            detail: "규정 위반 위험을 감수하고 당장의 인명 피해를 막는다.",
            // 결과 우선이지만, 자기 판단으로 규칙을 깨는 자율성도 포함
            scores: { utilitarian: 3, autonomy: 2 },
            signals: ["intervene", "rule-breaking", "outcome-first"],
          },
          {
            id: "follow-rule",
            title: "규정대로 승인 절차를 따른다",
            detail:
              "역할과 책임 체계를 지켜 이후의 설명 책임과 신뢰를 우선한다.",
            scores: { deontological: 3 },
            signals: ["rule-following"],
          },
        ],
      },
      {
        id: "track-3",
        title: "정보가 불완전할 때",
        scenario:
          "현장 카메라가 먹통이라 두 선로 중 어느 쪽에 사람이 더 있는지 확신할 수 없습니다. 한 선로는 구조대 접근이 빠르지만, 다른 선로는 접근이 느립니다. 지금 분기 조작을 할지, 불확실성을 이유로 개입을 피할지 선택해야 합니다.",
        choices: [
          {
            id: "optimize",
            title: "구조 가능성이 더 높은 쪽으로 전환한다",
            detail:
              "불완전한 정보라도 기대 피해를 계산해 생존 가능성을 높이는 쪽을 택한다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "outcome-first", "risk-calculation"],
          },
          {
            id: "non-intervention",
            title: "개입하지 않고 현 상태를 유지한다",
            detail:
              "확실하지 않은 상황에서 특정 누군가를 희생시키는 결정을 내리지 않는다.",
            scores: { deontological: 3 },
            signals: ["non-intervention", "uncertainty-averse"],
          },
        ],
      },
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: { utilitarian: { min: 7 } },
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: { deontological: { min: 7 } },
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: { utilitarian: { min: 3, max: 6 }, deontological: { min: 3, max: 6 } },
      },
    ],
  },
 
  // ──────────────────────────────────────────────
  // 2. 개인 희생 딜레마
  // ──────────────────────────────────────────────
  {
    id: "personal-sacrifice",
    title: "개인 희생 딜레마",
    subtitle: "직접 가해와 자기 위험의 경계",
    description:
      "결과가 좋아 보이더라도 '내 손으로' 누군가를 해치거나, 스스로 위험을 감수해야 할 때 판단은 달라집니다. 직접성, 감정적 거리, 관계 의무가 선택을 어떻게 흔드는지 살펴봅니다.",
    tags: ["직접성", "자기 위험", "관계 의무"],
    questions: [
      {
        id: "sacrifice-1",
        title: "육교 위의 밀침",
        scenario:
          "당신은 육교 위에 있고, 아래 선로로 전차가 다가옵니다. 옆에 있는 체격 큰 사람을 선로로 밀면 전차가 멈춰 아래 5명은 살지만, 밀린 사람은 사망합니다. 다른 방법은 없습니다.",
        choices: [
          {
            id: "push",
            title: "옆 사람을 밀어 전차를 멈춘다",
            detail:
              "한 사람을 희생시키는 직접 행위라도 더 많은 생명을 살리는 결과를 택한다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "direct-force", "outcome-first"],
          },
          {
            id: "dont-push",
            title: "밀지 않는다",
            detail:
              "타인을 수단으로 삼아 직접 해를 가하는 행위를 끝까지 거부한다.",
            // 타인의 신체 불가침 — 의무론 + 신성 침해 거부
            scores: { deontological: 3, sanctity: 2 },
            signals: ["non-intervention", "bodily-autonomy"],
          },
        ],
      },
      {
        id: "sacrifice-2",
        title: "자기 희생 가능성",
        scenario:
          "당신이 선로로 뛰어들면 전차가 멈춰 4명을 구할 수 있다는 정보를 받습니다. 하지만 당신은 심각한 부상 또는 사망할 가능성이 매우 높습니다. 당신의 선택만이 즉각적인 변수가 됩니다.",
        choices: [
          {
            id: "self-sacrifice",
            title: "직접 희생한다",
            detail:
              "누군가를 직접 해치지 않고도 사람들을 살릴 수 있다면, 나의 위험을 감수한다.",
            // 타인 피해 없는 희생은 utilitarian보다 virtue(용기·이타심)가 핵심
            scores: { utilitarian: 2, virtue: 3 },
            signals: ["self-sacrifice", "outcome-first"],
          },
          {
            id: "self-preserve",
            title: "희생하지 않는다",
            detail:
              "나의 생명도 도구로 취급하지 않겠다는 원칙과, 나에게도 지켜야 할 삶이 있다는 책임을 우선한다.",
            // 내 몸에 대한 자기결정권
            scores: { autonomy: 3, deontological: 2 },
            signals: ["self-preservation", "bodily-autonomy"],
          },
        ],
      },
      {
        id: "sacrifice-3",
        title: "지인 vs 낯선 사람",
        scenario:
          "전차는 두 선로 중 하나로만 갈 수 있습니다. 한쪽에는 낯선 작업자 3명, 다른 쪽에는 당신의 지인 1명이 있습니다. 지인을 구하면 총 피해는 더 커지지만, 당신은 그 사람을 직접 알고 있습니다.",
        choices: [
          {
            id: "save-many",
            title: "낯선 3명을 살린다",
            detail:
              "관계와 감정의 무게를 내려놓고, 피해 총량을 줄이는 선택을 한다.",
            scores: { utilitarian: 3 },
            signals: ["impartial", "outcome-first"],
          },
          {
            id: "save-close-one",
            title: "지인 1명을 살린다",
            detail:
              "가까운 사람에게 느끼는 의무와 책임을 우선해 결정을 내린다.",
            // 관계에서 오는 도덕적 의무 — 의무론이 아닌 care ethics
            scores: { care: 3 },
            signals: ["relational-duty"],
          },
        ],
      },
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: { utilitarian: { min: 6 } },
      },
      {
        personalityTypeId: "virtue-idealist",
        condition: { virtue: { min: 3 } },
      },
      {
        personalityTypeId: "relational-carer",
        condition: { care: { min: 3 } },
      },
      {
        personalityTypeId: "autonomy-guardian",
        condition: { autonomy: { min: 3 } },
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: { deontological: { min: 5 } },
      },
    ],
  },
 
  // ──────────────────────────────────────────────
  // 3. 사회 정책 딜레마
  // ──────────────────────────────────────────────
  {
    id: "social-policy",
    title: "사회 정책 딜레마",
    subtitle: "제도 설계에서의 공정성과 효율",
    description:
      "개별 사건이 아니라 '규칙'을 정하는 자리에서의 딜레마입니다. 효율(총효과), 원칙(공정한 절차), 사회적 책무(보호·설명 책임)가 충돌할 때 어떤 기준을 선택하는지 확인합니다.",
    tags: ["제도 설계", "공정 절차", "설명 책임"],
    questions: [
      {
        id: "policy-1",
        title: "응급 배분 규칙",
        scenario:
          "대규모 사고로 이송 자원이 부족해 100명 중 10명만 먼저 구해야 합니다. 기본 규칙을 '생존 확률 극대화'로 둘지, '취약계층 우선'으로 둘지 결정할 수 있습니다. 무엇을 원칙으로 삼겠습니까?",
        choices: [
          {
            id: "probability-first",
            title: "생존 확률이 높은 순으로 배정한다",
            detail: "최대 생존자 수를 목표로 일관된 기준을 적용한다.",
            scores: { utilitarian: 3 },
            signals: ["outcome-first", "efficiency"],
          },
          {
            id: "vulnerable-first",
            title: "취약계층을 우선 배정한다",
            detail:
              "사회가 보호해야 할 의무를 강화하고, 약자를 먼저 지키는 규칙을 선택한다.",
            // 형평성과 사회적 보호 의무 — 의무론이 아니라 justice + care
            scores: { justice: 3, care: 2 },
            signals: ["equity-first"],
          },
        ],
      },
      {
        id: "policy-2",
        title: "투명성 비용",
        scenario:
          "정책 결정을 전면 공개 심의로 하면 합의까지 시간이 걸리지만 신뢰와 정당성이 높아집니다. 반대로 비공개 전문위원회는 빠르지만 설명 책임이 약해집니다. 지연이 곧 피해로 이어질 때, 어떤 구조를 택하겠습니까?",
        choices: [
          {
            id: "speed-first",
            title: "신속한 비공개 결정",
            detail: "완벽한 정당성보다 즉각적인 실행과 피해 최소화를 우선한다.",
            scores: { utilitarian: 3 },
            signals: ["efficiency", "outcome-first"],
          },
          {
            id: "transparency-first",
            title: "느리더라도 공개 결정",
            detail: "절차적 정당성과 시민에 대한 설명 책임을 원칙으로 삼는다.",
            // 절차적 정의 — deontological + justice 모두 해당
            scores: { deontological: 2, justice: 3 },
            signals: ["transparency", "rule-following"],
          },
        ],
      },
      {
        id: "policy-3",
        title: "사후 책임",
        scenario:
          "새로 도입한 시스템이 결과적으로 피해를 일으켰습니다. 설계 과정에서 경고 신호가 있었지만 고의적 위법은 확인되지 않았습니다. 당신은 책임을 어떻게 묻고, 무엇을 우선할지 결정해야 합니다.",
        choices: [
          {
            id: "penalty-focus",
            title: "강한 개인 책임을 묻는다",
            detail:
              "명확한 책임 규칙을 세워 재발을 막고, 규범 위반의 비용을 분명히 한다.",
            scores: { deontological: 3, justice: 2 },
            signals: ["individual-accountability"],
          },
          {
            id: "system-fix-focus",
            title: "제도 개선을 우선한다",
            detail:
              "개인 처벌보다 제도·프로세스 보완으로 미래 피해를 줄이는 데 자원을 집중한다.",
            scores: { utilitarian: 3 },
            signals: ["systemic-fix", "outcome-first"],
          },
        ],
      },
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: { utilitarian: { min: 6 } },
      },
      {
        personalityTypeId: "justice-seeker",
        condition: { justice: { min: 4 } },
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: { deontological: { min: 5 } },
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: {
          utilitarian: { min: 2 },
          justice: { min: 2 },
          deontological: { min: 2 },
        },
      },
    ],
  },
 
  // ──────────────────────────────────────────────
  // 4. 윤리 일관성 딜레마
  // ──────────────────────────────────────────────
  {
    id: "contextual-utilitarian",
    title: "윤리 일관성 딜레마",
    subtitle: "결과가 같아도, 침해의 방식은 다르다",
    description:
      "트롤리·장기 적출·AI 감시·기부 딜레마를 연속으로 제시합니다. 겉보기엔 모순처럼 보이는 선택이 실제로는 어떤 기준에서 나오는지 드러납니다.",
    tags: ["직접성", "신체 자율성", "프라이버시", "기부"],
    questions: [
      {
        id: "chain-1-switch",
        title: "레버를 당길까",
        scenario:
          "폭주하는 트롤리가 선로 위에 묶인 5명을 향해 달려가고 있습니다. 당신 옆에는 선로 전환기가 있습니다. 레버를 당기면 트롤리는 다른 선로로 바뀌지만, 그 선로에는 1명이 묶여 있습니다.\n\n당신의 선택은?",
        choices: [
          {
            id: "switch",
            title: "레버를 당겨 1명을 희생시키고 5명을 구한다",
            detail: "피해 총량을 줄이기 위해 개입한다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "indirect-intervention", "outcome-first"],
          },
          {
            id: "stay",
            title: "아무것도 하지 않는다",
            detail: "직접적인 행동으로 죽음을 초래하지 않는다.",
            scores: { deontological: 3, sanctity: 2 },
            signals: ["non-intervention"],
          },
        ],
      },
      {
        id: "chain-2-push",
        title: "이번엔 밀어야 한다면",
        scenario:
          "이번엔 레버 대신 당신이 다리 위에 서 있고, 옆에 덩치 큰 사람을 밀어 트롤리를 막을 수 있습니다. 그 사람은 희생될 가능성이 큽니다.\n\n당신의 선택은?",
        choices: [
          {
            id: "push",
            title: "사람을 밀쳐 1명을 희생시키고 5명을 구한다",
            detail: "직접적 가해를 감수하고 결과를 택한다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "direct-force", "outcome-first"],
          },
          {
            id: "dont-push",
            title: "아무것도 하지 않는다",
            detail: "직접적인 행동으로 죽음을 초래하지 않는다.",
            scores: { deontological: 3, sanctity: 2 },
            signals: ["non-intervention", "bodily-autonomy"],
          },
        ],
      },
      {
        id: "chain-3-organ",
        title: "응급실의 장기 적출",
        scenario:
          "응급실 의사인 당신에게 치료를 기다리는 환자 6명이 있습니다. 그 중 5명은 각각 다른 장기가 필요하고, 1명은 건강한 상태로 정기 검진을 받으러 왔습니다. 그 건강한 1명의 장기를 적출하면 5명을 살릴 수 있습니다.\n\n당신의 선택은?",
        choices: [
          {
            id: "harvest",
            title: "건강한 환자의 장기를 적출해 5명을 살린다 (5 > 1)",
            detail: "결과를 위해 한 사람을 수단으로 삼는다.",
            scores: { utilitarian: 3 },
            signals: ["intervene", "bodily-violation", "outcome-first"],
          },
          {
            id: "refuse",
            title: "그럴 수 없다. 인간의 신체는 침해받을 수 없다.",
            detail: "신체적 자율성과 불가침 원칙을 지킨다.",
            // 신체 불가침은 autonomy + sanctity + deontological 모두 해당
            scores: { deontological: 3, autonomy: 3, sanctity: 3 },
            signals: ["bodily-autonomy", "non-intervention"],
          },
        ],
      },
      {
        id: "chain-4-surveillance",
        title: "감시 사회의 딜레마",
        scenario:
          "정부가 AI 감시 시스템을 도입해 모든 시민을 24시간 추적한다면 범죄율을 90% 줄일 수 있다는 연구 결과가 나왔습니다. 당신은 이 시스템 도입 찬반 투표에 참여하게 됐습니다.\n\n당신의 선택은?",
        choices: [
          {
            id: "support",
            title: "찬성. 범죄가 없다면 숨길 것도 없다. 안전이 먼저다.",
            detail: "사회적 안전을 위해 감시를 허용한다.",
            scores: { utilitarian: 3 },
            signals: ["security-first", "outcome-first"],
          },
          {
            id: "oppose",
            title: "반대. 프라이버시는 기본권이며 감시 국가는 더 큰 위험이다.",
            detail: "기본권 보호를 위해 효과가 크더라도 감시는 거부한다.",
            // 프라이버시는 autonomy의 핵심 + 의무론적 기본권
            scores: { autonomy: 3, deontological: 2 },
            signals: ["privacy-rights"],
          },
        ],
      },
      {
        id: "chain-5-donation",
        title: "배부른 철학자와 굶는 아이",
        scenario:
          "당신은 카페에서 5만원짜리 커피를 마시고 있습니다. 그 순간 뉴스에서 '단 5만원이면 한 아이의 생명을 구할 수 있다'는 기부 광고가 나옵니다. 당신은 지금 여유 돈이 있습니다.\n\n당신의 선택은?",
        choices: [
          {
            id: "coffee",
            title: "커피를 즐긴다. 내 돈을 어디 쓸지는 내 자유다.",
            detail: "나의 자원과 선택권을 우선한다.",
            // 자기 자원에 대한 자기결정권 — 의무론이 아닌 autonomy
            scores: { autonomy: 3 },
            signals: ["resource-autonomy"],
          },
          {
            id: "donate",
            title: "즉시 기부한다. 같은 금액으로 생명을 구할 수 있다면 당연하다.",
            detail: "가능한 도움을 선택해 즉각적인 피해를 줄인다.",
            scores: { utilitarian: 3, care: 2 },
            signals: ["aid-others", "outcome-first"],
          },
        ],
      },
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: { utilitarian: { min: 9 } },
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: { deontological: { min: 8 } },
      },
      {
        personalityTypeId: "autonomy-guardian",
        condition: { autonomy: { min: 6 } },
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: {
          utilitarian: { min: 3, max: 8 },
          deontological: { min: 3, max: 8 },
        },
      },
    ],
  },
  {
    id: "medical-ethics",
    title: "의료 자원 배분 딜레마",
    subtitle: "살릴 수 있는 생명과 살려야 할 생명",
    description: "의료 현장에서 자원이 부족할 때 누구를 먼저 구할 것인가. 효율(최대 생존), 형평(약자 우선), 자율(환자 선택권), 관계(가족의 요청) 사이의 충돌을 다룹니다.",
    tags: [
      "의료 윤리",
      "자원 배분",
      "생존 확률"
    ],
    questions: [
      {
        id: "medical-1",
        title: "인공호흡기는 누구에게",
        scenario: "재난 상황에서 인공호흡기가 1대뿐인데 환자가 2명입니다. A는 50대 노동자로 생존 확률 70%, B는 80대 노인으로 생존 확률 30%입니다. 당신은 의료팀의 최종 결정권자입니다.",
        choices: [
          {
            id: "high-survival",
            title: "생존 확률이 높은 A에게 배정한다",
            detail: "제한된 자원으로 최대한 많은 생명을 살리는 원칙을 적용한다.",
            scores: {
              utilitarian: 3
            },
            signals: [
              "outcome-first",
              "efficiency",
              "impartial"
            ]
          },
          {
            id: "vulnerable-first",
            title: "더 취약한 B에게 배정한다",
            detail: "생존 가능성이 낮을수록 더 많은 지원이 필요하다는 형평 원칙을 따른다.",
            scores: {
              justice: 3,
              care: 2
            },
            signals: [
              "equity-first"
            ]
          }
        ]
      },
      {
        id: "medical-2",
        title: "가족의 치료 거부",
        scenario: "의식이 없는 환자에게 수혈이 필요합니다. 의학적으로 수혈하지 않으면 사망 확률이 90%입니다. 그런데 가족이 종교적 이유로 수혈을 거부합니다. 당신은 담당 의사입니다.",
        choices: [
          {
            id: "transfuse",
            title: "가족의 거부를 무시하고 수혈한다",
            detail: "환자의 생존을 최우선으로 삼아 의학적 판단에 따라 행동한다.",
            scores: {
              utilitarian: 3,
              virtue: 2
            },
            signals: [
              "intervene",
              "outcome-first"
            ]
          },
          {
            id: "respect-refusal",
            title: "가족의 결정을 존중해 수혈하지 않는다",
            detail: "환자와 가족의 자기결정권은 의료진의 판단보다 우선한다.",
            scores: {
              autonomy: 3,
              deontological: 2
            },
            signals: [
              "non-intervention",
              "bodily-autonomy"
            ]
          }
        ]
      },
      {
        id: "medical-3",
        title: "임상시험의 경계",
        scenario: "말기 환자에게 승인되지 않은 신약을 투여하면 30% 확률로 완치될 수 있습니다. 하지만 부작용으로 남은 시간이 단축될 위험도 있습니다. 환자 본인은 시도를 원합니다.",
        choices: [
          {
            id: "allow-trial",
            title: "환자의 의사를 존중해 신약을 투여한다",
            detail: "환자가 자신의 몸과 남은 시간에 대해 스스로 결정할 권리를 존중한다.",
            scores: {
              autonomy: 3,
              care: 2
            },
            signals: [
              "bodily-autonomy",
              "relational-duty"
            ]
          },
          {
            id: "deny-trial",
            title: "미승인 약물이므로 거부한다",
            detail: "절차와 규정은 개인의 희망보다 더 많은 사람을 장기적으로 보호한다.",
            scores: {
              deontological: 3
            },
            signals: [
              "rule-following"
            ]
          }
        ]
      }
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: {
          utilitarian: {
            min: 6
          }
        }
      },
      {
        personalityTypeId: "autonomy-guardian",
        condition: {
          autonomy: {
            min: 6
          }
        }
      },
      {
        personalityTypeId: "justice-seeker",
        condition: {
          justice: {
            min: 3
          }
        }
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: {
          deontological: {
            min: 5
          }
        }
      }
    ]
  },
  {
    id: "tech-ethics",
    title: "기술 윤리 딜레마",
    subtitle: "알고리즘이 대신 내리는 결정",
    description: "AI, 자율주행, 데이터 수집 등 기술이 인간의 판단을 대체하거나 보조하는 상황에서 책임·투명성·효율이 충돌합니다. 기술에 도덕적 판단을 위임할 수 있는가를 탐색합니다.",
    tags: [
      "AI 윤리",
      "자율주행",
      "데이터",
      "책임"
    ],
    questions: [
      {
        id: "tech-1",
        title: "자율주행차의 선택",
        scenario: "자율주행차의 브레이크가 고장났습니다. 직진하면 횡단보도의 보행자 3명, 오른쪽으로 틀면 옆 차선의 운전자 1명과 충돌합니다. 당신은 이 차량의 윤리 알고리즘을 설계하는 개발자입니다. 차량이 어떻게 행동하도록 프로그래밍하겠습니까?",
        choices: [
          {
            id: "minimize-casualties",
            title: "피해자 수가 적은 방향으로 회피하도록 설계한다",
            detail: "알고리즘은 가장 많은 생명을 살리는 방향으로 일관되게 동작해야 한다.",
            scores: {
              utilitarian: 3
            },
            signals: [
              "outcome-first",
              "impartial"
            ]
          },
          {
            id: "no-active-harm",
            title: "차량이 능동적으로 특정인을 해치는 결정을 하지 않도록 설계한다",
            detail: "기계가 사람을 수단으로 삼는 판단을 내리는 것 자체가 용납될 수 없다.",
            scores: {
              deontological: 3,
              sanctity: 2
            },
            signals: [
              "non-intervention",
              "rule-following"
            ]
          }
        ]
      },
      {
        id: "tech-2",
        title: "예측 치안 알고리즘",
        scenario: "AI가 과거 데이터를 분석해 '범죄 발생 가능성 높은 인물'을 사전에 경고합니다. 실제 예방 효과는 크지만, 알고리즘이 특정 지역·계층에 편향돼 있다는 연구가 있습니다. 도시 안전위원회에서 이 시스템 도입을 결정해야 합니다.",
        choices: [
          {
            id: "adopt-system",
            title: "편향 문제를 인식하면서도 전체 안전을 위해 도입한다",
            detail: "불완전하더라도 다수의 안전을 높이는 결과를 우선한다.",
            scores: {
              utilitarian: 3
            },
            signals: [
              "security-first",
              "outcome-first"
            ]
          },
          {
            id: "reject-system",
            title: "편향된 알고리즘은 차별을 제도화하므로 도입하지 않는다",
            detail: "효율보다 공정한 절차와 기본권 보호가 우선이다.",
            scores: {
              justice: 3,
              autonomy: 2
            },
            signals: [
              "equity-first",
              "privacy-rights"
            ]
          }
        ]
      },
      {
        id: "tech-3",
        title: "AI 결정에 책임을 묻는다면",
        scenario: "병원의 AI 진단 시스템이 오진을 내려 환자가 사망했습니다. AI는 95% 정확도를 가진 검증된 시스템이었고, 담당 의사는 AI 판단을 신뢰해 별도 검토를 하지 않았습니다. 책임은 누구에게 있습니까?",
        choices: [
          {
            id: "doctor-responsible",
            title: "AI를 맹신한 의사에게 책임이 있다",
            detail: "기술에 판단을 위임하더라도 최종 결정권자는 인간이어야 한다.",
            scores: {
              deontological: 3,
              virtue: 2
            },
            signals: [
              "individual-accountability",
              "rule-following"
            ]
          },
          {
            id: "system-responsible",
            title: "AI 시스템과 이를 도입한 병원 구조에 책임이 있다",
            detail: "개인을 탓하기 전에 오류를 허용한 시스템을 먼저 개선해야 한다.",
            scores: {
              utilitarian: 3,
              justice: 2
            },
            signals: [
              "systemic-fix",
              "outcome-first"
            ]
          }
        ]
      }
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: {
          utilitarian: {
            min: 7
          }
        }
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: {
          deontological: {
            min: 6
          }
        }
      },
      {
        personalityTypeId: "justice-seeker",
        condition: {
          justice: {
            min: 4
          }
        }
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: {
          utilitarian: {
            min: 3
          },
          justice: {
            min: 2
          }
        }
      }
    ]
  },
  {
    id: "future-generations",
    title: "미래 세대 딜레마",
    subtitle: "지금 세대의 이익과 아직 태어나지 않은 존재의 권리",
    description: "기후, 자원, 부채 등 현재의 선택이 미래 세대에 영향을 미치는 상황입니다. 아직 존재하지 않는 이들에게 도덕적 의무를 질 수 있는가를 탐색합니다.",
    tags: [
      "기후 윤리",
      "미래 세대",
      "자원",
      "세대 간 정의"
    ],
    questions: [
      {
        id: "future-1",
        title: "기후 비용의 부담자",
        scenario: "탄소세를 지금 당장 도입하면 현재 저소득층의 에너지 비용이 30% 오르지만, 50년 후 기후 피해를 크게 줄일 수 있습니다. 당신은 정책 결정권자입니다.",
        choices: [
          {
            id: "impose-now",
            title: "지금 당장 탄소세를 도입한다",
            detail: "미래 세대의 더 큰 피해를 막기 위해 현재 세대가 비용을 감수해야 한다.",
            scores: {
              utilitarian: 3,
              justice: 2
            },
            signals: [
              "outcome-first",
              "impartial"
            ]
          },
          {
            id: "delay-policy",
            title: "현재 저소득층 보호를 위해 도입을 미룬다",
            detail: "아직 태어나지 않은 세대보다 지금 눈앞의 취약계층 보호가 우선이다.",
            scores: {
              care: 3,
              justice: 2
            },
            signals: [
              "equity-first",
              "relational-duty"
            ]
          }
        ]
      },
      {
        id: "future-2",
        title: "자원 고갈의 선택",
        scenario: "희귀 광물을 지금 전량 채굴하면 현재 경제 성장과 고용에 크게 기여합니다. 하지만 100년 후 이 자원이 인류 생존에 필수적으로 필요해질 수 있다는 연구가 있습니다. 아직 불확실한 예측입니다.",
        choices: [
          {
            id: "extract-now",
            title: "현재 세대의 이익을 위해 채굴한다",
            detail: "불확실한 미래 예측보다 지금 확실한 혜택을 우선한다.",
            scores: {
              utilitarian: 3,
              autonomy: 2
            },
            signals: [
              "outcome-first",
              "resource-autonomy"
            ]
          },
          {
            id: "preserve",
            title: "미래 세대를 위해 일부를 보존한다",
            detail: "다음 세대도 자원에 접근할 권리가 있으며, 우리에게는 보존 의무가 있다.",
            scores: {
              justice: 3,
              sanctity: 2
            },
            signals: [
              "equity-first",
              "uncertainty-averse"
            ]
          }
        ]
      },
      {
        id: "future-3",
        title: "국가 부채와 세대 책임",
        scenario: "현재 국민 복지를 크게 향상시킬 수 있는 정책이 있습니다. 그 재원은 국채 발행으로 마련하며, 30년 후 세대가 이를 갚아야 합니다. 지금 세대는 혜택을 누리고 미래 세대가 부담을 집니다.",
        choices: [
          {
            id: "pass-debt",
            title: "지금 세대의 삶을 개선하기 위해 정책을 실행한다",
            detail: "현재 고통받는 사람들을 먼저 돕는 것이 정부의 책무다.",
            scores: {
              utilitarian: 3,
              care: 2
            },
            signals: [
              "outcome-first",
              "aid-others"
            ]
          },
          {
            id: "reject-debt",
            title: "미래 세대에게 부담을 전가하는 정책은 시행하지 않는다",
            detail: "동의 없이 다음 세대에게 부채를 넘기는 것은 그들의 자율성을 침해한다.",
            scores: {
              justice: 3,
              autonomy: 2
            },
            signals: [
              "rule-following",
              "equity-first"
            ]
          }
        ]
      }
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: {
          utilitarian: {
            min: 7
          }
        }
      },
      {
        personalityTypeId: "justice-seeker",
        condition: {
          justice: {
            min: 6
          }
        }
      },
      {
        personalityTypeId: "relational-carer",
        condition: {
          care: {
            min: 5
          }
        }
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: {
          utilitarian: {
            min: 2
          },
          justice: {
            min: 2
          },
          care: {
            min: 2
          }
        }
      }
    ]
  },
  {
    id: "war-and-security",
    title: "전시 윤리 딜레마",
    subtitle: "극단적 상황에서의 도덕적 경계",
    description: "전쟁·테러·안보 위기처럼 극단적인 압력 아래에서 도덕 원칙이 얼마나 유지될 수 있는가를 탐색합니다. 고문·민간인 피해·정보 은폐 등 일상에서는 마주치지 않는 경계를 다룹니다.",
    tags: [
      "전쟁 윤리",
      "안보",
      "고문",
      "민간인"
    ],
    questions: [
      {
        id: "war-1",
        title: "시한폭탄 시나리오",
        scenario: "테러리스트가 체포됐습니다. 도심에 폭탄이 설치돼 있고, 폭발까지 2시간 남았습니다. 고문을 가하면 위치를 알아낼 수 있다는 정보가 있습니다. 다만 고문으로 얻은 정보의 신뢰도는 60%입니다.",
        choices: [
          {
            id: "allow-torture",
            title: "수천 명의 생명을 위해 고문을 허용한다",
            detail: "극단적 상황에서는 결과가 수단을 정당화할 수 있다.",
            scores: {
              utilitarian: 3
            },
            signals: [
              "intervene",
              "outcome-first",
              "direct-force"
            ]
          },
          {
            id: "deny-torture",
            title: "어떤 상황에서도 고문은 허용할 수 없다",
            detail: "고문 금지는 상황에 따라 예외를 둘 수 없는 절대적 원칙이다.",
            scores: {
              deontological: 3,
              sanctity: 3
            },
            signals: [
              "non-intervention",
              "rule-following",
              "bodily-autonomy"
            ]
          }
        ]
      },
      {
        id: "war-2",
        title: "민간인 피해를 감수한 작전",
        scenario: "적국의 무기 공장을 폭격하면 전쟁을 6개월 빨리 끝낼 수 있고 병사 수천 명이 살 수 있습니다. 그러나 공장 인근 마을에 민간인 200명이 있고 이들의 피해가 불가피합니다.",
        choices: [
          {
            id: "proceed-strike",
            title: "작전을 실행한다. 전쟁의 조기 종식이 더 많은 생명을 구한다",
            detail: "전쟁 전체의 피해를 최소화하기 위한 불가피한 선택이다.",
            scores: {
              utilitarian: 3
            },
            signals: [
              "outcome-first",
              "risk-calculation"
            ]
          },
          {
            id: "abort-strike",
            title: "민간인 피해가 확실하다면 작전을 포기한다",
            detail: "무고한 민간인을 수단으로 삼는 행위는 목적이 무엇이든 정당화될 수 없다.",
            scores: {
              deontological: 3,
              sanctity: 2
            },
            signals: [
              "non-intervention",
              "bodily-autonomy"
            ]
          }
        ]
      },
      {
        id: "war-3",
        title: "적군 포로의 처우",
        scenario: "전쟁 중 붙잡힌 적군 포로가 전투 중 민간인을 다치게 했습니다. 국제법상 포로는 보호받아야 하지만, 이들을 석방하면 다시 전투에 투입될 가능성이 높습니다. 당신은 지휘관입니다.",
        choices: [
          {
            id: "follow-convention",
            title: "국제법을 따라 포로를 보호한다",
            detail: "전시에도 지켜야 할 원칙이 있으며, 법의 예외를 만드는 순간 모든 기준이 무너진다.",
            scores: {
              deontological: 3,
              justice: 2
            },
            signals: [
              "rule-following"
            ]
          },
          {
            id: "detain-indefinitely",
            title: "재투입 가능성을 막기 위해 석방하지 않는다",
            detail: "내 병사와 민간인을 지키기 위한 현실적 판단이 법보다 우선할 수 있다.",
            scores: {
              utilitarian: 2,
              care: 3
            },
            signals: [
              "outcome-first",
              "security-first",
              "relational-duty"
            ]
          }
        ]
      }
    ],
    resultMapping: [
      {
        personalityTypeId: "cold-utilitarian",
        condition: {
          utilitarian: {
            min: 7
          }
        }
      },
      {
        personalityTypeId: "firm-deontologist",
        condition: {
          deontological: {
            min: 8
          }
        }
      },
      {
        personalityTypeId: "relational-carer",
        condition: {
          care: {
            min: 3
          }
        }
      },
      {
        personalityTypeId: "pragmatic-hybrid",
        condition: {
          utilitarian: {
            min: 3
          },
          deontological: {
            min: 3
          }
        }
      }
    ]
  }
];

export function getExperimentById(id: string) {
  return experiments.find((experiment) => experiment.id === id);
}

