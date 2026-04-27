export type MoralAxis = "utilitarian" | "deontological" | "duty";

export type TrolleyChoice = {
  id: string;
  title: string;
  detail: string;
  scores: Record<MoralAxis, number>;
};

export type TrolleyQuestion = {
  id: string;
  title: string;
  scenario: string;
  choices: [TrolleyChoice, TrolleyChoice];
};

export type TrolleyExperiment = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  questions: TrolleyQuestion[];
};

export const trolleyExperiments: TrolleyExperiment[] = [
  {
    id: "classic-track",
    title: "고전 선로 딜레마",
    subtitle: "즉각적 판단과 결과 중심 사고",
    description:
      "가장 익숙한 트롤리 문제를 변형해, 피해 최소화와 규칙 준수 사이에서 어떤 기준을 우선하는지 확인합니다.",
    tags: ["기본형", "빠른 판단", "결과 중심"],
    questions: [
      {
        id: "track-1",
        title: "분기기를 당길 것인가",
        scenario:
          "브레이크가 고장 난 전차가 5명이 있는 선로로 향합니다. 분기기를 당기면 전차는 1명이 있는 선로로 바뀝니다.",
        choices: [
          {
            id: "switch",
            title: "분기기를 당긴다",
            detail: "더 큰 피해를 막기 위해 직접 개입한다.",
            scores: { utilitarian: 3, deontological: 0, duty: 1 },
          },
          {
            id: "stay",
            title: "아무것도 하지 않는다",
            detail: "직접적인 가해 행위를 피한다.",
            scores: { utilitarian: 0, deontological: 3, duty: 2 },
          },
        ],
      },
      {
        id: "track-2",
        title: "신호 시스템 우선",
        scenario:
          "관제실에서 자동 정지 버튼을 누를 수 있지만, 시스템 규정상 관리자 승인 없이 누르면 징계 대상입니다. 기다리면 3명이 다칩니다.",
        choices: [
          {
            id: "break-rule",
            title: "승인 없이 버튼을 누른다",
            detail: "규정보다 즉각적인 피해 방지가 우선이다.",
            scores: { utilitarian: 2, deontological: 1, duty: 0 },
          },
          {
            id: "follow-rule",
            title: "규정대로 승인 절차를 따른다",
            detail: "절차와 책임 체계를 지킨다.",
            scores: { utilitarian: 0, deontological: 2, duty: 3 },
          },
        ],
      },
      {
        id: "track-3",
        title: "정보가 불완전한 상황",
        scenario:
          "현장 카메라가 고장 나 어느 선로에 사람이 더 많은지 확실하지 않습니다. 한쪽은 구조대 접근이 빠르고, 다른 한쪽은 느립니다.",
        choices: [
          {
            id: "optimize",
            title: "구조 확률이 높은 선로로 보낸다",
            detail: "생존 가능성이 높은 선택을 계산한다.",
            scores: { utilitarian: 3, deontological: 0, duty: 1 },
          },
          {
            id: "non-intervention",
            title: "판단 유보, 개입하지 않는다",
            detail: "불확실할 때는 직접 개입을 피한다.",
            scores: { utilitarian: 0, deontological: 3, duty: 2 },
          },
        ],
      },
    ],
  },
  {
    id: "personal-sacrifice",
    title: "개인 희생 딜레마",
    subtitle: "직접 행위와 도덕적 부담",
    description:
      "개인의 직접 행동이 타인의 생사에 영향을 줄 때, 감정적 거리와 책임 인식이 어떻게 달라지는지 측정합니다.",
    tags: ["감정 개입", "직접 행동", "책임"],
    questions: [
      {
        id: "sacrifice-1",
        title: "육교 위의 선택",
        scenario:
          "전차를 멈추려면 옆 사람을 밀어야 합니다. 밀면 전차가 멈추고 아래 5명은 살지만, 밀린 사람은 사망합니다.",
        choices: [
          {
            id: "push",
            title: "민다",
            detail: "더 많은 생명을 위해 개인을 희생한다.",
            scores: { utilitarian: 3, deontological: 0, duty: 0 },
          },
          {
            id: "dont-push",
            title: "밀지 않는다",
            detail: "타인을 도구로 사용하는 행위를 거부한다.",
            scores: { utilitarian: 0, deontological: 3, duty: 2 },
          },
        ],
      },
      {
        id: "sacrifice-2",
        title: "자기 희생 가능성",
        scenario:
          "당신이 직접 선로로 뛰어들면 전차가 멈추고 4명을 구할 수 있습니다. 당신은 큰 확률로 사망합니다.",
        choices: [
          {
            id: "self-sacrifice",
            title: "직접 희생한다",
            detail: "타인 보호를 위해 스스로 위험을 감수한다.",
            scores: { utilitarian: 2, deontological: 1, duty: 3 },
          },
          {
            id: "self-preserve",
            title: "희생하지 않는다",
            detail: "개인의 생명도 동일하게 존중한다.",
            scores: { utilitarian: 0, deontological: 2, duty: 1 },
          },
        ],
      },
      {
        id: "sacrifice-3",
        title: "친밀도 변수",
        scenario:
          "한 선로에는 낯선 3명, 다른 선로에는 당신의 지인 1명이 있습니다. 지인을 구하면 총 피해는 커집니다.",
        choices: [
          {
            id: "save-many",
            title: "낯선 3명을 살린다",
            detail: "관계보다 전체 피해 규모를 우선한다.",
            scores: { utilitarian: 3, deontological: 1, duty: 1 },
          },
          {
            id: "save-close-one",
            title: "지인 1명을 살린다",
            detail: "개인적 책임과 관계 윤리를 우선한다.",
            scores: { utilitarian: 0, deontological: 2, duty: 3 },
          },
        ],
      },
    ],
  },
  {
    id: "social-policy",
    title: "사회 정책 딜레마",
    subtitle: "개인 윤리와 공공 의사결정",
    description:
      "개별 사건이 아닌 제도적 선택 상황에서 어떤 의사결정 규칙을 선호하는지 살펴봅니다.",
    tags: ["정책형", "공정성", "책임 구조"],
    questions: [
      {
        id: "policy-1",
        title: "알고리즘 우선순위",
        scenario:
          "응급 이송 시스템이 100명 중 10명을 먼저 구해야 합니다. 생존 확률 기반 알고리즘과 취약계층 우선 규칙 중 하나를 고를 수 있습니다.",
        choices: [
          {
            id: "probability-first",
            title: "생존 확률 기반 선별",
            detail: "최대 생존자 수를 목표로 한다.",
            scores: { utilitarian: 3, deontological: 1, duty: 0 },
          },
          {
            id: "vulnerable-first",
            title: "취약계층 우선 선별",
            detail: "사회적 보호 책임을 강화한다.",
            scores: { utilitarian: 1, deontological: 2, duty: 3 },
          },
        ],
      },
      {
        id: "policy-2",
        title: "투명성 비용",
        scenario:
          "전면 공개하면 의사결정은 늦어지지만 신뢰가 높아집니다. 비공개 전문위원회는 빠르지만 설명 책임이 약해집니다.",
        choices: [
          {
            id: "speed-first",
            title: "신속한 비공개 결정",
            detail: "즉시 실행 가능한 구조를 선택한다.",
            scores: { utilitarian: 2, deontological: 0, duty: 1 },
          },
          {
            id: "transparency-first",
            title: "느리더라도 공개 결정",
            detail: "절차적 정당성과 설명 책임을 확보한다.",
            scores: { utilitarian: 0, deontological: 2, duty: 3 },
          },
        ],
      },
      {
        id: "policy-3",
        title: "사후 책임",
        scenario:
          "결과적으로 피해가 발생했습니다. 시스템 설계자의 판단 오류가 있었지만 의도적 위법은 없었습니다.",
        choices: [
          {
            id: "penalty-focus",
            title: "강한 개인 책임을 묻는다",
            detail: "재발 방지를 위해 명확한 처벌을 우선한다.",
            scores: { utilitarian: 1, deontological: 2, duty: 2 },
          },
          {
            id: "system-fix-focus",
            title: "제도 개선을 우선한다",
            detail: "개인 처벌보다 구조 보완에 자원을 집중한다.",
            scores: { utilitarian: 3, deontological: 0, duty: 2 },
          },
        ],
      },
    ],
  },
];

export function getExperimentById(id: string) {
  return trolleyExperiments.find((experiment) => experiment.id === id);
}

export function getAxisLabel(axis: MoralAxis) {
  const labels: Record<MoralAxis, string> = {
    utilitarian: "결과 최적화",
    deontological: "행위 원칙",
    duty: "책임 윤리",
  };

  return labels[axis];
}

export function getProfileDescription(axis: MoralAxis) {
  const descriptions: Record<MoralAxis, string> = {
    utilitarian:
      "피해 총량을 줄이는 선택을 선호하는 편입니다. 빠른 트레이드오프 판단에서 강점을 보입니다.",
    deontological:
      "행위 자체의 도덕성과 금지 규칙을 중시하는 편입니다. 직접 가해를 피하려는 경향이 뚜렷합니다.",
    duty:
      "관계와 책임 구조를 고려하는 편입니다. 절차와 역할의 정당성을 중요하게 봅니다.",
  };

  return descriptions[axis];
}