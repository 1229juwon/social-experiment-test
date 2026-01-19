'use client';

import { useState } from 'react';

export default function PersonalityTypeExperiment() {
  const [step, setStep] = useState<'quiz' | 'result'>('quiz');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({ extrovert: 0, introvert: 0, cautious: 0, bold: 0 });
  // extrovert vs introvert, cautious vs bold
  const questions = [
    {
      text: '새 프로젝트가 생겼을 때',
      options: [
        { text: '팀과 함께 아이디어를 나누는 것을 선호한다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 0 } },
        { text: '혼자 생각해본 후 피드백을 받는 것을 선호한다', scores: { extrovert: 0, introvert: 1, cautious: 0, bold: 0 } },
      ],
    },
    {
      text: '게임 플레이 스타일',
      options: [
        { text: '멀티플레이를 즐기며 협력한다', scores: { extrovert: 1, introvert: 0, cautious: 0, bold: 0 } },
        { text: '싱글플레이에서 전략을 짜며 플레이한다', scores: { extrovert: 0, introvert: 1, cautious: 0, bold: 0 } },
      ],
    },
    {
      text: '의사결정 시 주로',
      options: [
        { text: '여러 선택지를 신중히 비교 검토한다 (꼼꼼함)', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
        { text: '직관적으로 빠르게 결정한다 (대담함)', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
      ],
    },
    {
      text: '실수에 대해',
      options: [
        { text: '미리 실수를 방지하려고 계획한다', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
        { text: '실패하면서 배우는 것을 선호한다', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
      ],
    },
    {
      text: '새로운 기술 학습',
      options: [
        { text: '널리 알려진 검증된 기술을 배운다', scores: { extrovert: 0, introvert: 0, cautious: 1, bold: 0 } },
        { text: '최신 핫한 기술을 먼저 배워본다', scores: { extrovert: 0, introvert: 0, cautious: 0, bold: 1 } },
      ],
    },
  ];

  const personalityTypes = {
    introvert_cautious: {
      type: '신중한 세부조정가',
      emoji: '🔍',
      description: '꼼꼼하고 소심한 성향의 당신은 세부사항에 주의를 기울입니다.',
      strengths: [
        '버그를 미리 찾아낸다',
        '코드 리뷰에서 놓친 부분을 발견한다',
        '장기 프로젝트에서 안정성을 제공한다',
      ],
      tips: [
        '의사결정이 너무 오래 걸릴 수 있으니, 데드라인을 정해두세요',
        '자신의 신중함이 팀의 강점임을 알아주세요',
      ],
    },
    introvert_bold: {
      type: '침착한 혁신가',
      emoji: '💡',
      description: '독립적이면서도 새로운 것에 도전하는 당신은 창의적입니다.',
      strengths: [
        '깊이 있는 솔루션을 만든다',
        '혼자 복잡한 문제를 해결한다',
        '새로운 아키텍처를 제안한다',
      ],
      tips: [
        '팀과의 소통을 조금 더 적극적으로 해보세요',
        '당신의 아이디어가 팀에 좋은 영감을 줄 수 있습니다',
      ],
    },
    extrovert_cautious: {
      type: '신중한 협력자',
      emoji: '🤝',
      description: '활발하지만 신중한 당신은 팀 환경에서 빛납니다.',
      strengths: [
        '팀과 좋은 관계를 유지한다',
        '충돌을 잘 해결한다',
        '문제를 함께 풀려고 한다',
      ],
      tips: [
        '리더십 역할을 고려해보세요',
        '신중함으로 팀의 안정성을 높여주세요',
      ],
    },
    extrovert_bold: {
      type: '대담한 리더',
      emoji: '⭐',
      description: '활발하고 도전적인 당신은 팀을 이끌어갑니다.',
      strengths: [
        '팀의 사기를 올린다',
        '새로운 프로젝트를 빠르게 시작한다',
        '어려운 상황에서도 긍정적이다',
      ],
      tips: [
        '세부사항도 신경 써주세요',
        '급속한 결정이 실수를 만들 수 있으니 한 번 더 체크하세요',
      ],
    },
  };

  const handleAnswer = (scoreData: any) => {
    const newScores = {
      extrovert: scores.extrovert + scoreData.extrovert,
      introvert: scores.introvert + scoreData.introvert,
      cautious: scores.cautious + scoreData.cautious,
      bold: scores.bold + scoreData.bold,
    };
    setScores(newScores);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setStep('result');
    }
  };

  const getPersonalityType = () => {
    const socialAxis = scores.extrovert > scores.introvert ? 'extrovert' : 'introvert';
    const decisionAxis = scores.cautious > scores.bold ? 'cautious' : 'bold';
    return `${socialAxis}_${decisionAxis}` as keyof typeof personalityTypes;
  };

  const handleReset = () => {
    setStep('quiz');
    setCurrentQuestion(0);
    setScores({ extrovert: 0, introvert: 0, cautious: 0, bold: 0 });
  };

  if (step === 'result') {
    const typeKey = getPersonalityType();
    const personality = personalityTypes[typeKey];

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          당신의 개발자 성격 유형
        </h2>

        <div className="space-y-6">
          <div className="bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900 dark:to-purple-900 p-8 rounded-lg text-center">
            <div className="text-6xl mb-4">{personality.emoji}</div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {personality.type}
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              {personality.description}
            </p>
          </div>

          <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
            <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              당신의 강점 💪
            </h4>
            <ul className="space-y-2">
              {personality.strengths.map((strength, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                  <span className="text-green-600 dark:text-green-400 font-bold">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              발전 팁 💡
            </h4>
            <ul className="space-y-2">
              {personality.tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">→</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
            <h4 className="text-lg font-bold mb-3 text-gray-900 dark:text-white">
              성격 척도
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <span>내향적 ← → 외향적</span>
                  <span>{scores.introvert > scores.extrovert ? '내향' : '외향'}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-red-500 h-3 rounded-full transition-all"
                    style={{
                      width: `${(scores.extrovert / (scores.extrovert + scores.introvert)) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                  <span>신중함 ← → 대담함</span>
                  <span>{scores.cautious > scores.bold ? '신중' : '대담'}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-orange-500 h-3 rounded-full transition-all"
                    style={{
                      width: `${(scores.bold / (scores.cautious + scores.bold)) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 text-white font-bold py-3 rounded-lg transition"
          >
            다시 시작
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            개발자 성격 유형 진단
          </h2>
          <span className="text-gray-600 dark:text-gray-400">
            {currentQuestion + 1} / {questions.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-pink-600 to-purple-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {question.text}
        </h3>
      </div>

      <div className="space-y-3">
        {question.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(option.scores)}
            className="w-full text-left bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900 dark:to-purple-900 hover:from-pink-100 hover:to-purple-100 dark:hover:from-pink-800 dark:hover:to-purple-800 p-4 rounded-lg transition border-2 border-transparent hover:border-purple-500"
          >
            <p className="text-gray-900 dark:text-white font-semibold">
              {option.text}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
