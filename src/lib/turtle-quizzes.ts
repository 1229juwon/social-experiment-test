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
        aliases: ["엄마", "어머니", "모친", "여성", "여자"],
      },
      {
        id: "patient_is_her_child",
        description: "환자는 의사의 친자식이다.",
        aliases: ["아들", "딸", "자녀", "자식", "아이", "친자"],
      },
      {
        id: "mother_not_father",
        description: "어머니는 아버지가 아니다.",
        aliases: ["부모", "부친"],
      },
      {
        id: "no_trick_identity",
        description:
          "환자와 의사는 서로의 신원을 알고 있으며, 변장/동명이인 같은 장난 요소는 없다.",
        aliases: ["신원", "동명이인", "변장", "쌍둥이", "가짜", "신분 위장"],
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
      {
        id: "direct_reveal_mother",
        description: "핵심 반전을 그대로 지목하는 질문",
        examples: [
          "의사가 엄마야?",
          "의사가 어머니인 게 반전이야?",
          "의사가 여자라서 그런 거야?",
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
];

export function getTurtleQuizById(quizId: string): TurtleQuiz | undefined {
  return turtleQuizzes.find((quiz) => quiz.id === quizId);
}
