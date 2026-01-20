'use client';

import { useState } from 'react';

export default function RiskToleranceExperiment() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [showResult, setShowResult] = useState(false);

  const scenarios = [
    {
      title: '게임 투자 시나리오',
      description: '새 게임 프로젝트에 참여할 기회가 있습니다.',
      safeOption: {
        label: '안정적인 프로젝트',
        description: '이미 검증된 게임 엔진(Unity/Unreal)을 사용. 확실한 결과 보장. 하지만 창의성 제한.',
      },
      riskOption: {
        label: '혁신적인 프로젝트',
        description: '새로운 엔진이나 기술 사용. 성공하면 큰 성과지만 실패 위험도 있음.',
      },
    },
    {
      title: '코드 리팩토링 결정',
      description: '복잡한 레거시 코드 처리 방법',
      safeOption: {
        label: '단계적 개선',
        description: '현재 코드를 유지하면서 필요한 부분만 수정. 안전하지만 근본적 해결 안됨.',
      },
      riskOption: {
        label: '전면 재구축',
        description: '코드를 완전히 재작성. 더 나은 구조지만 개발 시간 길고 버그 위험.',
      },
    },
    {
      title: '게이밍 취미 활용',
      description: '게임을 직업에 활용하는 방법',
      safeOption: {
        label: '현재 직업 유지',
        description: '개발자로 일하면서 게임은 취미로. 안정적이지만 꿈을 못 이룬다고 느낌.',
      },
      riskOption: {
        label: '게임 개발로 전환',
        description: '게임 개발 회사로 이직 또는 인디 게임 개발 시작. 열정적이지만 불확실성 높음.',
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
    const riskCount = choices.filter((c) => c === 'risk').length;
    const riskPercentage = (riskCount / scenarios.length) * 100;

    let riskProfile = '';
    if (riskPercentage >= 66) {
      riskProfile = '높은 위험 감수자';
    } else if (riskPercentage >= 33) {
      riskProfile = '균형잡힌 의사결정자';
    } else {
      riskProfile = '위험 회피자';
    }

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          위험 감수 성향 분석 결과
        </h2>

        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900 dark:to-cyan-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              당신의 위험 감수 성향
            </h3>
            <div className="mb-4 text-center">
              <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-300 mb-1">
                {riskProfile}
              </p>
              <p className="text-lg text-gray-700 dark:text-gray-300">
                위험 추구 점수: {riskPercentage.toFixed(0)}%
              </p>
            </div>
            <div className="flex justify-between items-center mb-4">
              <div className="text-center flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">안정 추구</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">
                  {(100 - riskPercentage).toFixed(0)}%
                </p>
              </div>
              <div className="text-center flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">위험 감수</p>
                <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-300">
                  {riskPercentage.toFixed(0)}%
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-blue-600 to-cyan-600 h-4 rounded-full transition-all"
                style={{ width: `${riskPercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              당신의 성향 분석
            </h3>
            {riskPercentage >= 66 ? (
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                당신은 높은 위험을 감수할 수 있는 성향입니다. 새로운 기회에 도전적이며, 불확실한 상황에서도 대담한 결정을 합니다. 이는 창업, 혁신, 새로운 프로젝트에서 유리할 수 있지만, 과도한 위험으로 인한 손실에 주의해야 합니다.
              </p>
            ) : riskPercentage >= 33 ? (
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                당신은 상황에 따라 위험과 안정성의 균형을 맞추는 성향입니다. 신중하면서도 필요할 때는 도전할 수 있습니다. 이는 가장 현실적이고 효과적인 의사결정 방식입니다.
              </p>
            ) : (
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                당신은 위험을 피하고 안정성을 추구하는 성향입니다. 신중하게 계획하고 손실을 최소화하려고 합니다. 이는 재정 관리나 중요한 결정에서는 좋지만, 새로운 기회를 놓칠 수 있습니다.
              </p>
            )}
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li><strong>강점:</strong> {riskPercentage >= 66 ? '대담함, 창의성, 빠른 결정' : riskPercentage >= 33 ? '균형잡힌 판단, 현실감각, 신중함' : '신중함, 계획성, 손실 회피'}</li>
              <li><strong>약점:</strong> {riskPercentage >= 66 ? '과도한 자신감, 손실 위험' : riskPercentage >= 33 ? '때로 우유부단함' : '기회 포착 어려움, 혁신 부족'}</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">시나리오별 선택</h3>
            {scenarios.map((scenario, idx) => (
              <div key={idx} className={`p-4 rounded-lg border-l-4 ${choices[idx] === 'risk' ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-900' : 'border-blue-500 bg-blue-50 dark:bg-blue-900'}`}>
                <p className="font-bold text-gray-900 dark:text-white mb-1">{scenario.title}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  선택: <strong>{choices[idx] === 'risk' ? scenario.riskOption.label : scenario.safeOption.label}</strong>
                </p>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              위험 감수 성향에 영향을 주는 요소들
            </h3>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li><strong>성격(Personality):</strong> 신경증 성향이 높으면 위험 회피 경향</li>
              <li><strong>경험(Experience):</strong> 과거 손실 경험이 있으면 위험 회피</li>
              <li><strong>나이와 재무상황:</strong> 나이가 들수록, 자본이 많을수록 위험 감수 경향</li>
              <li><strong>문화:</strong> 문화에 따라 위험 감수 성향이 다름</li>
            </ul>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 rounded-lg transition"
          >
            다시 시작
          </button>
        </div>
      </div>
    );
  }
            </div>
          </div>

          <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              소심하지만 꼼꼼한 성격 분석
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              당신의 성격 유형을 바탕으로 한 분석:
            </p>
            {riskPercentage <= 33 ? (
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p>
                  <strong>✓ 장점:</strong> 신중한 계획, 높은 완성도, 위험 최소화
                </p>
                <p>
                  <strong>⚠ 주의:</strong> 때론 좋은 기회를 놓칠 수 있으니, 신중한 검토 후 과감한 결정도 필요합니다.
                </p>
              </div>
            ) : riskPercentage <= 66 ? (
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p>
                  <strong>✓ 장점:</strong> 균형잡힌 판단, 신중함과 도전 정신의 조화
                </p>
                <p>
                  <strong>💡 추천:</strong> 현재의 균형 유지하되, 성장 기회에는 도전해보세요.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p>
                  <strong>✓ 장점:</strong> 도전 정신, 창의성, 새로운 시도에 개방적
                </p>
                <p>
                  <strong>💡 조언:</strong> 꼼꼼한 성격을 활용하여 위험 요소를 미리 계획하세요.
                </p>
              </div>
            )}
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              개발자로서의 인사이트
            </h3>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>기술 선택 시 새로운 기술과 검증된 기술의 균형 필요</li>
              <li>프로젝트 스타일에 맞는 의사결정 중요</li>
              <li>소심함은 버그를 줄이는 강점, 자신감 있게 활용하세요</li>
            </ul>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 rounded-lg transition"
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
            위험 감수 성향 실험
          </h2>
          <span className="text-gray-600 dark:text-gray-400">
            {currentScenario + 1} / {scenarios.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-cyan-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentScenario + 1) / scenarios.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          {scenario.title}
        </h3>
        <p className="text-gray-700 dark:text-gray-300">
          {scenario.description}
        </p>
      </div>

      <div className="space-y-4">
        <button
          onClick={() => handleChoice('safe')}
          className="w-full text-left bg-blue-50 dark:bg-blue-900 hover:bg-blue-100 dark:hover:bg-blue-800 p-6 rounded-lg transition border-2 border-blue-500"
        >
          <h4 className="font-bold text-blue-700 dark:text-blue-300 mb-2">
            ✓ {scenario.safeOption.label}
          </h4>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            {scenario.safeOption.description}
          </p>
        </button>

        <button
          onClick={() => handleChoice('risk')}
          className="w-full text-left bg-orange-50 dark:bg-orange-900 hover:bg-orange-100 dark:hover:bg-orange-800 p-6 rounded-lg transition border-2 border-orange-500"
        >
          <h4 className="font-bold text-orange-700 dark:text-orange-300 mb-2">
            ⚡ {scenario.riskOption.label}
          </h4>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            {scenario.riskOption.description}
          </p>
        </button>
      </div>
    </div>
  );
}
