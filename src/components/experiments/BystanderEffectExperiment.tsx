'use client';

import { useState } from 'react';

export default function BystanderEffectExperiment() {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [currentScenario, setCurrentScenario] = useState(0);

  const scenarios = [
    {
      title: '길에서 넘어진 사람',
      description: '한 사람이 길에서 심하게 넘어져서 도움이 필요합니다. 주변에 몇 명의 사람이 있을 때 도움을 줄 확률은?',
      witnesses: [1, 3, 10],
      actualHelpRates: [85, 62, 31], // 방관자 효과
    },
    {
      title: '긴급 의료 상황',
      description: '사람이 갑자기 의식을 잃고 쓰러졌습니다. 주변에 있는 사람들 수에 따라 도움이 올 확률은?',
      witnesses: [1, 5, 15],
      actualHelpRates: [90, 55, 20],
    },
    {
      title: '소매치기 목격',
      description: '누군가 지갑을 빼앗으려는 것을 봤습니다. 주변에 있는 사람들 수에 따라 신고할 확률은?',
      witnesses: [1, 4, 8],
      actualHelpRates: [80, 48, 28],
    },
  ];

  const scenario = scenarios[currentScenario];

  const handleChoice = (index: number) => {
    setSelectedChoice(index);
    setShowResult(true);
  };

  const handleNext = () => {
    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(currentScenario + 1);
      setSelectedChoice(null);
      setShowResult(false);
    } else {
      // 최종 결과 화면
    }
  };

  if (showResult) {
    const witnesses = scenario.witnesses[selectedChoice!];
    const helpRate = scenario.actualHelpRates[selectedChoice!];

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          결과
        </h2>

        <div className="space-y-6">
          <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
              주변 사람 수: {witnesses}명
            </h3>
            <p className="text-lg font-bold text-red-600 dark:text-red-300">
              실제 도움 확률: {helpRate}%
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
              방관자 효과란?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              주변에 사람이 많을수록 개인이 도움을 줄 가능성이 낮아지는 현상입니다.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li><strong>책임 확산:</strong> 다른 사람이 도와줄 거라고 생각</li>
              <li><strong>다원무지:</strong> 다른 사람의 반응을 보고 판단</li>
              <li><strong>사회적 억제:</strong> 다른 사람의 판단을 두려워함</li>
            </ul>
          </div>

          <button
            onClick={handleNext}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition"
          >
            {currentScenario < scenarios.length - 1 ? '다음 시나리오' : '실험 완료'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {scenario.title}
        </h2>
        <span className="text-gray-600 dark:text-gray-400">
          시나리오 {currentScenario + 1} / {scenarios.length}
        </span>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg mb-8">
        <p className="text-gray-900 dark:text-white text-lg">
          {scenario.description}
        </p>
      </div>

      <div className="space-y-3 mb-8">
        {scenario.witnesses.map((count, idx) => (
          <button
            key={idx}
            onClick={() => handleChoice(idx)}
            className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-700 text-gray-900 dark:text-white font-semibold py-4 rounded-lg transition border-2 border-transparent hover:border-indigo-500"
          >
            주변에 <strong className="text-lg">{count}명</strong>이 있을 때
          </button>
        ))}
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          💡 팁: 주변에 사람이 많을수록 도움을 줄 확률이 높을까요, 낮을까요?
        </p>
      </div>
    </div>
  );
}
