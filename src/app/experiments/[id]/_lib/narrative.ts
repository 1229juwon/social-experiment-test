import type { SelectedAnswer } from "@/lib/scoring";

export type NarrativeProfile = {
  badgeLabel: string;
  profileName: string;
  summary: string;
  keyFindings: string[];
  tensionTitle?: string;
  tensionBody?: string;
  philosopherTitle?: string;
  philosopherBody?: string;
};

function pickAnswer(answers: SelectedAnswer[], questionId: string) {
  return answers.find((answer) => answer.questionId === questionId) ?? null;
}

export function buildNarrativeProfile(
  experimentId: string,
  selectedAnswers: SelectedAnswer[],
): NarrativeProfile | null {
  if (experimentId !== "contextual-utilitarian") {
    return null;
  }

  const switchAnswer = pickAnswer(selectedAnswers, "chain-1-switch");
  const pushAnswer = pickAnswer(selectedAnswers, "chain-2-push");
  const organAnswer = pickAnswer(selectedAnswers, "chain-3-organ");
  const surveillanceAnswer = pickAnswer(selectedAnswers, "chain-4-surveillance");
  const donationAnswer = pickAnswer(selectedAnswers, "chain-5-donation");

  if (!switchAnswer || !pushAnswer || !organAnswer || !surveillanceAnswer || !donationAnswer) {
    return null;
  }

  const didSwitch = switchAnswer.choiceId === "switch";
  const didPush = pushAnswer.choiceId === "push";
  const harvestedOrgan = organAnswer.choiceId === "harvest";
  const opposedSurveillance = surveillanceAnswer.choiceId === "oppose";
  const donated = donationAnswer.choiceId === "donate";

  const trolleyIntervention = didSwitch || didPush;
  const bodyRedLine = !harvestedOrgan;
  const rightsRedLine = opposedSurveillance;
  const resourceAutonomy = !donated;

  const isContextualUtilitarian = didSwitch && bodyRedLine && (rightsRedLine || resourceAutonomy);
  const isOutcomeFirst = trolleyIntervention && harvestedOrgan && !opposedSurveillance && donated;
  const isPrincipleFirst = !trolleyIntervention && bodyRedLine && opposedSurveillance;

  const keyFindings: string[] = [];

  if (didSwitch && bodyRedLine) {
    keyFindings.push(
      "행위와 신체 침해를 구분합니다: 트롤리에서는 레버를 당겨 개입했지만, 응급실에서는 장기 적출을 거부했어요. 같은 5 vs 1이라도 ‘간접적 개입(선로 전환)’과 ‘직접적 신체 침해(장기 적출)’를 다른 차원의 문제로 보는 경향이 있습니다. (철학에서 말하는 ‘이중 효과 원칙’과 비슷하게 해석할 수 있어요.)",
    );
  } else if (trolleyIntervention && harvestedOrgan) {
    keyFindings.push(
      "결과를 일관되게 우선합니다: 트롤리와 장기 적출 모두에서 ‘더 많은 생명을 살리는’ 쪽으로 적극 개입했어요. 수단의 불편함보다 결과의 총량을 더 중요하게 봅니다.",
    );
  } else if (!trolleyIntervention && bodyRedLine) {
    keyFindings.push(
      "직접적인 원인 제공을 피합니다: 트롤리에서도, 장기 적출에서도 개입을 멈췄어요. ‘내가 직접 원인이 되는 선택’ 자체를 강한 금지선으로 두는 패턴입니다.",
    );
  }

  if (rightsRedLine && resourceAutonomy) {
    keyFindings.push(
      "개인의 자율성을 강하게 중시합니다: 감시 사회는 반대했고, 기부도 ‘내 돈은 내 자유’ 쪽에 가까웠다면, 공권력이나 도덕적 압박이 개인의 선택권을 침해하는 것을 경계하는 신념이 큽니다. 밀/노직 같은 자유주의 전통과도 닿아 있을 수 있어요.",
    );
  } else if (rightsRedLine && donated) {
    keyFindings.push(
      "권리와 도움을 동시에 챙깁니다: 감시 사회는 반대했지만, 기부는 선택했어요. ‘기본권 보호’와 ‘타인 돕기’ 사이에서 균형을 잘 잡는 편입니다.",
    );
  } else if (!rightsRedLine && resourceAutonomy) {
    keyFindings.push(
      "안전·질서의 효용은 인정하지만, 개인 자원은 지키려 합니다: 감시는 찬성했지만 기부는 거부했다면, 공적 안전과 사적 선택권을 서로 다른 영역으로 분리해 보는 경향이 있습니다.",
    );
  }

  if (didSwitch && rightsRedLine) {
    keyFindings.push(
      "결과보다 ‘침해의 성격’을 봅니다: 트롤리에서는 피해 최소화를 위해 개입했지만, 범죄율이 90% 줄어들어도 감시는 거부했어요. 당신에게 결과는 항상 1순위가 아니라, 그 결과를 위해 무엇을 침해하느냐가 핵심 기준입니다.",
    );
  } else if (trolleyIntervention && !rightsRedLine) {
    keyFindings.push(
      "효과가 크다면 강한 개입도 수용합니다: 트롤리에서 개입했고 감시도 찬성했다면, 공익적 결과(안전/피해 감소)를 위해 강한 수단을 허용하는 편입니다.",
    );
  }

  const tensionTitle = trolleyIntervention && resourceAutonomy ? "내재된 긴장" : undefined;
  const tensionBody = trolleyIntervention && resourceAutonomy
    ? "레버를 당기는 것과 5만원을 내는 것, 둘 다 ‘같은 수의 생명을 살리는 선택’일 수 있습니다. 그런데 둘이 다르게 느껴진다면, 결정적인 차이는 무엇일까요? (싱어식 질문으로 바꾸면: ‘둘 다 같은 생명을 구하는데 왜 다른가요?’)"
    : undefined;

  let philosopherTitle: string | undefined;
  let philosopherBody: string | undefined;

  if (isContextualUtilitarian) {
    philosopherTitle = "가까운 철학자(힌트)";
    philosopherBody =
      "마이클 왈저(Michael Walzer)의 ‘영역별 정의’ 관점이 잘 맞을 수 있어요. 신체(불가침), 재산(자유), 공권력(견제)처럼 영역마다 다른 규칙이 적용된다고 보는 해석입니다.";
  } else if (isOutcomeFirst) {
    philosopherTitle = "가까운 철학자(힌트)";
    philosopherBody =
      "피터 싱어(Peter Singer)처럼 결과 중심의 윤리(효용/피해 최소화)와 가까울 수 있어요. 중요한 건 ‘얼마나 많은 고통을 줄였는가’라는 기준입니다.";
  } else if (isPrincipleFirst) {
    philosopherTitle = "가까운 철학자(힌트)";
    philosopherBody =
      "칸트(Immanuel Kant)나 노직(Robert Nozick)처럼 ‘타인의 권리/자율성은 침해될 수 없다’는 원칙을 강하게 두는 전통과 닿아 있을 수 있어요.";
  }

  const badgeLabel = "핵심 발견";

  if (isContextualUtilitarian) {
    return {
      badgeLabel,
      profileName: "맥락적 공리주의자",
      summary:
        "언뜻 보면 일관성이 없어 보일 수 있지만, 실제로는 ‘피해 총량’과 ‘침해의 성격(신체/권리/자원)’을 구분해 적용하는 일관된 논리가 드러납니다.",
      keyFindings,
      tensionTitle,
      tensionBody,
      philosopherTitle,
      philosopherBody,
    };
  }

  if (isOutcomeFirst) {
    return {
      badgeLabel,
      profileName: "일관된 결과주의자",
      summary:
        "여러 딜레마에서 ‘더 많은 사람을 살리는 결과’를 일관되게 우선하는 패턴이 보입니다.",
      keyFindings,
      philosopherTitle,
      philosopherBody,
    };
  }

  if (isPrincipleFirst) {
    return {
      badgeLabel,
      profileName: "권리·원칙 우선형",
      summary:
        "개입이 가져올 결과가 크더라도, ‘넘어서는 안 되는 원칙/권리’가 먼저라는 패턴이 보입니다.",
      keyFindings,
      philosopherTitle,
      philosopherBody,
    };
  }

  return {
    badgeLabel,
    profileName: "혼합형",
    summary:
      "상황별로 중요하게 보는 기준이 달라지는 패턴이 보입니다. 아래 포인트를 기준으로 스스로의 ‘금지선’이 어디인지 점검해 보세요.",
    keyFindings,
    tensionTitle,
    tensionBody,
    philosopherTitle,
    philosopherBody,
  };
}
