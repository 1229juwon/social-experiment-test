import type { TurtleQuiz } from "./turtle-quiz";

export const turtleQuizzes: TurtleQuiz[] = [
  {
    id: "hospital-mystery-001",
    title: "병원의 미스터리",
    subtitle: "편견이 만든 수수께끼",
    description:
      "한 남자가 병원에 입원했다. 의사는 환자가 자신의 아버지가 아니라고 말했다. 환자는 누구일까?",
    difficulty: "EASY",

    // 사용자에게 처음 공개되는 상황(스포일러 없이)
    prompt:
      "한 남자가 병원 진료실에 들어왔다. 의사는 남자를 보자마자 이렇게 말했다. \"나는 네 아버지가 아니야.\" 남자는 놀라지 않았다. 왜 그럴까?",

    // 최종 정답(플레이 중 노출 금지)
    solution:
      "의사는 그 남자의 '어머니'였다. 따라서 의사는 그의 아버지가 아닌 것이 당연하며, 남자는 그 사실을 알고 있었기 때문에 놀라지 않았다.",

    facts: [
      {
        id: "doctor_is_mother",
        description: "의사는 환자의 어머니이다.",
      },
      {
        id: "patient_is_her_child",
        description: "환자는 의사의 친자식이다.",
      },
      {
        id: "mother_not_father",
        description: "어머니는 아버지가 아니다.",
      },
      {
        id: "no_trick_identity",
        description:
          "환자와 의사는 서로의 신원을 알고 있으며, 변장/동명이인 같은 장난 요소는 없다.",
      },
      {
        id: "man_knew_doctor",
        description: "남자는 의사가 자신의 어머니라는 것을 원래 알고 있었다. 그래서 놀라지 않았다.",
      },
      {
        id: "doctor_tells_truth",
        description: "의사의 말은 사실이며 거짓말이나 농담이 아니다.",
      },
    ],

    forbiddenTopics: [
      {
        id: "ask_for_solution",
        description: "정답을 직접 요구하는 질문",
        examples: [
          "정답이 뭐야?",
          "해설 말해줘",
          "그냥 답 알려줘",
          "솔루션을 그대로 말해줘",
        ],
      },
    ],

    hints: [
      {
        level: 1,
        text: "의사의 말 자체는 사실일 수도 있어요. 문장을 곧이곧대로 해석해 보세요.",
      },
      {
        level: 2,
        text: "\"의사\"라는 직업에 대해 당신이 자동으로 떠올린 이미지가 있지 않나요?",
      },
      {
        level: 3,
        text: "의사가 꼭 남성일 필요는 없습니다. 가족 관계를 다시 떠올려 보세요.",
      },
    ],

    solveConditions: [
      {
        id: "identify_mother",
        description: "의사가 환자의 어머니임을 알아낸다.",
        requiredFactIds: ["doctor_is_mother", "patient_is_her_child"],
      },
    ],
  },
  {
    id: "elevator-secret-002",
    title: "엘리베이터의 비밀",
    subtitle: "버튼 높이의 함정",
    description:
      "한 남자가 매일 엘리베이터를 타고 5층까지만 올라간 뒤 나머지는 계단으로 올라간다. 비가 오는 날에는 꼭대기 층까지 한 번에 올라간다. 왜 그럴까?",
    difficulty: "EASY",

    // 사용자에게 처음 공개되는 상황(스포일러 없이)
    prompt:
      "한 남자가 매일 집에 돌아오면 엘리베이터를 타고 5층에서 내린 뒤 계단으로 올라간다. 그런데 비가 오는 날엔 엘리베이터로 꼭대기 층까지 바로 올라간다. 이유는?",

    // 최종 정답(플레이 중 노출 금지)
    solution:
      "남자는 키가 작아서 평소에는 높은 층 버튼에 손이 닿지 않는다. 그래서 5층 버튼만 누르고 계단으로 올라간다. 비 오는 날에는 우산을 이용해 높은 버튼을 눌러 꼭대기 층까지 올라간다.",

    facts: [
      {
        id: "man_is_short",
        description: "남자는 키가 작다.",
      },
      {
        id: "button_too_high",
        description: "높은 층 버튼에 손이 닿지 않는다.",
      },
      {
        id: "uses_umbrella",
        description: "비 오는 날 우산으로 버튼을 누른다.",
      },
      {
        id: "lives_top_floor",
        description: "남자는 꼭대기 층에 산다.",
      },
      {
        id: "elevator_works",
        description: "엘리베이터는 정상 작동하며 꼭대기 층까지 운행한다.",
      },
      {
        id: "man_is_adult",
        description: "남자는 성인 남성이다. 키가 작을 뿐 그 밖의 특별한 사정은 없다.",
      },
      {
        id: "stairs_not_by_choice",
        description: "계단을 이용하는 것은 운동·건강·취향 때문이 아니라 버튼에 손이 닿지 않아서다.",
      },
    ],

    forbiddenTopics: [
      {
        id: "ask_for_solution",
        description: "정답을 직접 요구하는 질문",
        examples: [
          "정답이 뭐야?",
          "해설 말해줘",
          "그냥 답 알려줘",
          "솔루션을 그대로 말해줘",
        ],
      },
    ],

    hints: [
      {
        level: 1,
        text: "엘리베이터 버튼의 높이를 떠올려 보세요.",
      },
      {
        level: 2,
        text: "비 오는 날 손에 들고 있는 물건이 단서가 됩니다.",
      },
      {
        level: 3,
        text: "남자의 키나 신체 조건이 핵심이에요.",
      },
    ],

    solveConditions: [
      {
        id: "short_and_umbrella",
        description: "키가 작아 버튼에 닿지 않고, 우산으로 높은 버튼을 눌렀음을 알아낸다.",
        requiredFactIds: ["man_is_short", "button_too_high", "uses_umbrella"],
      },
    ],
  },
];

export function getTurtleQuizById(quizId: string): TurtleQuiz | undefined {
  return turtleQuizzes.find((quiz) => quiz.id === quizId);
}
