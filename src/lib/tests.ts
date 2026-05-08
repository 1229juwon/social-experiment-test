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
];

export function getExperimentById(id: string) {
  return experiments.find((experiment) => experiment.id === id);
}

