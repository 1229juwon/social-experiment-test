'use client';

import { useState } from 'react';

export default function FramingEffectExperiment() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);

  const scenarios = [
    {
      title: '질병 확산 시뮬레이션',
      preamble: '6000명이 전염병에 감염될 위기에 놓여있습니다. 두 가지 대응 방안이 있습니다.',
      positiveFrame: {
        label: '적극적 대응안',
        description: '이 방안을 실행하면 200명이 확실히 살 수 있습니다.',
      },
      negativeFrame: {
        label: '보수적 대응안',
        description: '이 방안을 실행하면 5800명이 죽을 수도 있고 6000명이 모두 살 수도 있습니다.',
      },
    },
    {
      title: '투자 결정',
      preamble: '100만 원을 투자할 기회가 있습니다.',
      positiveFrame: {
        label: '확실한 수익안',
        description: '이 상품에 투자하면 30만 원의 이익을 확실히 얻을 수 있습니다.',
      },
      negativeFrame: {
        label: '고위험 상품',
        description: '이 상품에 투자하면 70만 원을 잃을 수도 있고 100만 원을 얻을 수도 있습니다.',
      },
    },
  ];

  const handleChoice = (choice: string) => {
    const newChoices = [...choices, choice];
    setChoices(newChoices);

    if (currentScenario < scenarios.length - 1) {
      setCurrentScenario(currentScenario + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleReset = () => {
    setCurrentScenario(0);
    setChoices([]);
    setShowResult(false);
  };

  if (showResult) {
    const positiveCount = choices.filter((c) => c === 'positive').length;

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          실험 결과
        </h2>

        <div className="space-y-6">
          <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
            <p className="text-lg text-gray-700 dark:text-gray-300 mb-4">
              <strong>선택 분석:</strong>
            </p>
            <div className="space-y-2">
              {scenarios.map((scenario, idx) => (
                <div key={idx} className="border-l-4 border-purple-500 pl-4 py-2">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {scenario.title}
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {choices[idx] === 'positive'
                      ? `${scenario.positiveFrame.label} 선택`
                      : `${scenario.negativeFrame.label} 선택`}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              프레이밍 효과란?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              같은 정보도 표현 방식에 따라 의사결정이 달라지는 현상입니다. 같은 상황도:
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li><strong>긍정적 표현</strong>(얻는 것): 위험회피 → 확실한 선택</li>
              <li><strong>부정적 표현</strong>(잃는 것): 위험추구 → 도박적 선택</li>
            </ul>
            <p className="text-gray-700 dark:text-gray-300 mt-4">
              💡 결과: 표현 방식에 따라 다른 선택을 했나요?
            </p>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition"
          >
            다시 시작
          </button>
        </div>
      </div>
    );
  }

  const scenario = scenarios[currentScenario];

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            프레이밍 효과 실험
          </h2>
          <span className="text-gray-600 dark:text-gray-400">
            {currentScenario + 1} / {scenarios.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-purple-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentScenario + 1) / scenarios.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
          {scenario.title}
        </h3>
        <p className="text-gray-700 dark:text-gray-300">
          {scenario.preamble}
        </p>
      </div>

      <div className="space-y-4">
        <button
          onClick={() => handleChoice('positive')}
          className="w-full text-left bg-green-50 dark:bg-green-900 hover:bg-green-100 dark:hover:bg-green-800 p-6 rounded-lg transition border-2 border-green-500"
        >
          <h4 className="font-bold text-green-700 dark:text-green-300 mb-2">
            ✓ {scenario.positiveFrame.label}
          </h4>
          <p className="text-gray-700 dark:text-gray-300">
            {scenario.positiveFrame.description}
          </p>
        </button>

        <button
          onClick={() => handleChoice('negative')}
          className="w-full text-left bg-orange-50 dark:bg-orange-900 hover:bg-orange-100 dark:hover:bg-orange-800 p-6 rounded-lg transition border-2 border-orange-500"
        >
          <h4 className="font-bold text-orange-700 dark:text-orange-300 mb-2">
            ⚠ {scenario.negativeFrame.label}
          </h4>
          <p className="text-gray-700 dark:text-gray-300">
            {scenario.negativeFrame.description}
          </p>
        </button>
      </div>
    </div>
  );
}
