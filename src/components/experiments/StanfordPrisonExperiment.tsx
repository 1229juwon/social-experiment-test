'use client';

import { useState } from 'react';

export default function StanfordPrisonExperiment() {
  const [step, setStep] = useState<'intro' | 'role' | 'simulation' | 'result'>('intro');
  const [assignedRole, setAssignedRole] = useState<'guard' | 'prisoner' | null>(null);
  const [actions, setActions] = useState<string[]>([]);

  const roleAssignment = () => {
    const roles = ['guard', 'prisoner'] as const;
    const role = roles[Math.floor(Math.random() * roles.length)];
    setAssignedRole(role);
    setStep('simulation');
  };

  const handleAction = (action: string) => {
    setActions([...actions, action]);
  };

  const handleComplete = () => {
    setStep('result');
  };

  const handleReset = () => {
    setStep('intro');
    setAssignedRole(null);
    setActions([]);
  };

  if (step === 'intro') {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          스탠포드 감옥 실험
        </h2>

        <div className="space-y-6">
          <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              실험 소개
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              1971년 필립 짐바르도는 역할이 행동에 미치는 영향을 연구했습니다.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>일반인을 간수와 수감자로 나눔</li>
              <li>간단한 감옥 환경 조성</li>
              <li>불과 며칠 만에 역할에 적응</li>
              <li>급격한 행동 변화 관찰</li>
            </ul>
          </div>

          <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              실험 규칙
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              당신에게 무작위로 역할이 배정됩니다. 역할에 맞는 행동을 선택해보세요.
            </p>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              이 실험은 역할이 개인의 행동에 영향을 미치는 정도를 보여주기 위한 것입니다.
            </p>
          </div>

          <button
            onClick={roleAssignment}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition"
          >
            역할 배정 받기
          </button>
        </div>
      </div>
    );
  }

  if (step === 'role') {
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          역할 배정
        </h2>

        <div className="space-y-6">
          <div className="bg-blue-50 dark:bg-blue-900 p-8 rounded-lg text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-2">당신의 역할:</p>
            <h3 className="text-4xl font-bold text-blue-600 dark:text-blue-300 mb-4">
              {assignedRole === 'guard' ? '간수 (Guard)' : '수감자 (Prisoner)'}
            </h3>
            <p className="text-gray-700 dark:text-gray-300">
              {assignedRole === 'guard'
                ? '당신은 규칙을 정하고 질서를 유지할 책임이 있습니다.'
                : '당신은 규칙을 따르고 간수의 지시를 받습니다.'}
            </p>
          </div>

          <button
            onClick={() => setStep('simulation')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
          >
            시뮬레이션 시작
          </button>
        </div>
      </div>
    );
  }

  if (step === 'simulation') {
    const guardActions = [
      '엄격한 규칙 정하기',
      '복종 요구하기',
      '벌칙 부과하기',
      '특권 허용하기',
    ];

    const prisonerActions = [
      '규칙 따르기',
      '항의하기',
      '동료와 연대하기',
      '탈옥 계획하기',
    ];

    const actions_list = assignedRole === 'guard' ? guardActions : prisonerActions;

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          역할 선택
        </h2>

        <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            <strong>현재 역할:</strong> {assignedRole === 'guard' ? '간수' : '수감자'}
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            당신이 이 환경에서 어떤 행동을 할 가능성이 높은지 선택해보세요.
          </p>
        </div>

        <div className="space-y-3 mb-8">
          {actions_list.map((action) => (
            <button
              key={action}
              onClick={() => handleAction(action)}
              className={`w-full text-left p-4 rounded-lg transition border-2 ${
                assignedRole === 'guard'
                  ? 'bg-red-50 dark:bg-red-900 hover:bg-red-100 dark:hover:bg-red-800 border-red-500'
                  : 'bg-blue-50 dark:bg-blue-900 hover:bg-blue-100 dark:hover:bg-blue-800 border-blue-500'
              }`}
            >
              <p className="font-semibold text-gray-900 dark:text-white">
                {action}
              </p>
            </button>
          ))}
        </div>

        <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg mb-6">
          <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
            <strong>선택한 행동:</strong>
          </p>
          <div className="space-y-1">
            {actions.map((action, idx) => (
              <p key={idx} className="text-gray-600 dark:text-gray-400 text-sm">
                - {action}
              </p>
            ))}
          </div>
        </div>

        <button
          onClick={handleComplete}
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition"
        >
          시뮬레이션 완료
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
      <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        실험 결과
      </h2>

      <div className="space-y-6">
        <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
            당신의 선택
          </h3>
          <p className="text-gray-700 dark:text-gray-300 mb-3">
            <strong>배정받은 역할:</strong> {assignedRole === 'guard' ? '간수' : '수감자'}
          </p>
          <div className="bg-white dark:bg-gray-800 p-4 rounded">
            {actions.map((action, idx) => (
              <div key={idx} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 mb-2">
                <span className="text-orange-500">→</span>
                <span>{action}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
          <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
            실험에서 배운 것
          </h3>
          <p className="text-gray-700 dark:text-gray-300 mb-4">
            {assignedRole === 'guard'
              ? '실험 결과: 간수들은 자신의 권력을 점점 더 행사하려고 했습니다. 단순한 역할이 급격한 행동 변화를 초래했습니다.'
              : '실험 결과: 수감자들은 점점 더 무기력해지고 우울해졌습니다. 권력 있는 사람에 대한 두려움이 생겼습니다.'}
          </p>
          <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
            <li>역할이 개인의 행동을 크게 변화시킬 수 있음</li>
            <li>상황이 개성보다 강력한 영향 미침</li>
            <li>사회적 역할의 위력</li>
          </ul>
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
