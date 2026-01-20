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
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">스탠포드 감옥 실험</h2>

                <div className="space-y-6">
                    <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">실험 개요</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            1971년 필립 짐바르도(Philip Zimbardo)는 역할과 상황이 행동에 미치는 영향을 연구했습니다. 정상적인 대학생들이 간수와 수감자 역할을
                            하게 되었을 때 어떤 일이 벌어졌을까요?
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>실험 대상:</strong> 정신 건강한 대학생 24명
                            </li>
                            <li>
                                <strong>역할 배정:</strong> 무작위로 간수와 수감자로 나눔
                            </li>
                            <li>
                                <strong>환경:</strong> 대학 지하실에 만든 감옥
                            </li>
                            <li>
                                <strong>기간:</strong> 2주 예정이었으나 6일 만에 중단
                            </li>
                            <li>
                                <strong>결과:</strong> 간수들의 학대와 수감자들의 정서 불안정
                            </li>
                        </ul>
                    </div>

                    <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">실험 규칙</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">당신에게 무작위로 역할이 배정됩니다. 역할에 맞는 행동을 선택해보세요.</p>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">이 실험은 역할이 개인의 행동에 영향을 미치는 정도를 보여주기 위한 것입니다.</p>
                    </div>

                    <button onClick={roleAssignment} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">
                        역할 배정 받기
                    </button>
                </div>
            </div>
        );
    }

    if (step === 'role') {
        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">역할 배정</h2>

                <div className="space-y-6">
                    <div className="bg-blue-50 dark:bg-blue-900 p-8 rounded-lg text-center">
                        <p className="text-gray-600 dark:text-gray-400 mb-2">당신의 역할:</p>
                        <h3 className="text-4xl font-bold text-blue-600 dark:text-blue-300 mb-4">
                            {assignedRole === 'guard' ? '간수 (Guard)' : '수감자 (Prisoner)'}
                        </h3>
                        <p className="text-gray-700 dark:text-gray-300">
                            {assignedRole === 'guard' ? '당신은 규칙을 정하고 질서를 유지할 책임이 있습니다.' : '당신은 규칙을 따르고 간수의 지시를 받습니다.'}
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
            '명확한 규칙 정하고 선포하기 (권위 확립)',
            '수감자들의 복종 요구하기 (지배)',
            '규칙 위반에 대해 벌칙 부과하기 (처벌)',
            '일부 수감자에게 특권 주기 (분열)',
            '규칙을 점점 엄격하게 만들기 (점진적 통제)',
        ];

        const prisonerActions = [
            '규칙을 따르고 순응하기 (협력)',
            '부당한 대우에 항의하기 (저항)',
            '다른 수감자들과 함께 행동하기 (집단 행동)',
            '간수의 명령을 무시하기 (반항)',
            '감정적으로 무너지기 (정서 붕괴)',
        ];

        const actions_list = assignedRole === 'guard' ? guardActions : prisonerActions;

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">역할 시뮬레이션</h2>

                <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                    <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">{assignedRole === 'guard' ? '👮 간수' : '🔗 수감자'}</p>
                    <p className="text-gray-700 dark:text-gray-300">
                        {assignedRole === 'guard'
                            ? '당신은 감옥의 질서를 유지하고 통제할 권한이 있습니다. 어떤 행동을 취하겠습니까?'
                            : '당신은 감옥에 갇힌 수감자입니다. 이 불공평한 상황에 어떻게 대응하겠습니까?'}
                    </p>
                </div>

                <div className="space-y-3 mb-8">
                    {actions_list.map((action, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleAction(action)}
                            className={`w-full text-left p-4 rounded-lg transition border-2 font-semibold ${
                                assignedRole === 'guard'
                                    ? 'bg-red-50 dark:bg-red-900 hover:bg-red-100 dark:hover:bg-red-800 border-red-500 text-gray-900 dark:text-white'
                                    : 'bg-blue-50 dark:bg-blue-900 hover:bg-blue-100 dark:hover:bg-blue-800 border-blue-500 text-gray-900 dark:text-white'
                            }`}
                        >
                            {action}
                        </button>
                    ))}
                </div>

                <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-lg mb-6">
                    <p className="text-sm font-bold text-gray-900 dark:text-white mb-2">📝 당신의 선택 ({actions.length}개):</p>
                    <div className="space-y-1">
                        {actions.length === 0 ? (
                            <p className="text-gray-600 dark:text-gray-400 text-sm italic">아직 선택하지 않았습니다. 위의 버튼을 클릭하여 행동을 선택하세요.</p>
                        ) : (
                            actions.map((action, idx) => (
                                <p key={idx} className="text-gray-600 dark:text-gray-400 text-sm">
                                    • {action}
                                </p>
                            ))
                        )}
                    </div>
                </div>

                <button onClick={handleComplete} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">
                    시뮬레이션 완료
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">실험 결과 및 분석</h2>

            <div className="space-y-6">
                <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">당신의 역할과 행동</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                        <strong>배정받은 역할:</strong> {assignedRole === 'guard' ? '👮 간수 (Authority)' : '🔗 수감자 (Powerless)'}
                    </p>
                    <div className="bg-white dark:bg-gray-800 p-4 rounded">
                        {actions.length === 0 ? (
                            <p className="text-gray-600 dark:text-gray-400 italic">행동을 선택하지 않았습니다.</p>
                        ) : (
                            <div className="space-y-2">
                                {actions.map((action, idx) => (
                                    <div key={idx} className="flex items-start gap-3 text-gray-700 dark:text-gray-300">
                                        <span className={`text-lg font-bold ${assignedRole === 'guard' ? 'text-red-500' : 'text-blue-500'}`}>
                                            {assignedRole === 'guard' ? '→' : '←'}
                                        </span>
                                        <span>{action}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                    <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">실험 결과 해석</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">
                        {assignedRole === 'guard'
                            ? '실제 실험: 간수들은 시간이 지나면서 권력을 점점 더 남용했습니다. 단순한 역할 배정이 학대와 억압으로 이어졌습니다. 많은 간수들이 의도적으로 수감자들을 괴롭히려고 했습니다.'
                            : '실제 실험: 수감자들은 점점 더 무기력하고 우울해졌습니다. 처음에 저항하던 수감자들도 나중에는 복종하게 되었습니다. 일부는 심각한 정서 불안정을 보였습니다.'}
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                        <li>
                            <strong>상황의 힘:</strong> 개인의 성격보다 상황이 행동을 결정
                        </li>
                        <li>
                            <strong>권력의 부패:</strong> 권위가 주어지면 권력을 남용하려는 경향
                        </li>
                        <li>
                            <strong>역할의 내면화:</strong> 역할이 진짜 자기의 일부가 됨
                        </li>
                        <li>
                            <strong>시스템의 영향:</strong> 개별 성격이 아닌 제도가 행동을 좌우
                        </li>
                    </ul>
                </div>

                <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">역사적 배경 및 비판</h3>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                        Philip Zimbardo의 1971년 스탠포드 감옥 실험은 상황의 힘을 보여줬지만, 나중에 여러 비판을 받았습니다:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-3">
                        <li>
                            <strong>조작 논란:</strong> 짐바르도가 간수들에게 무의식적으로 영향을 주었을 가능성
                        </li>
                        <li>
                            <strong>참가자 선발:</strong> 권력에 민감한 사람들이 자신을 간수로 표현하려고 한 가능성
                        </li>
                        <li>
                            <strong>윤리 문제:</strong> 실험 참가자들에게 심각한 심리적 해를 입힘
                        </li>
                    </ul>
                    <p className="text-gray-700 dark:text-gray-300 font-semibold">
                        하지만 여전히 "상황은 개인의 행동에 강력한 영향을 미친다"는 중요한 교훈을 제시합니다.
                    </p>
                </div>

                <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">이 실험의 의미와 교훈</h3>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                        <li>
                            <strong>권력 감시:</strong> 권력을 가진 사람들은 항상 자신의 행동을 점검해야 함
                        </li>
                        <li>
                            <strong>체크와 밸런스:</strong> 권력의 남용을 막기 위한 시스템이 필수
                        </li>
                        <li>
                            <strong>역할 인식:</strong> 우리가 맡은 역할이 우리의 정체성을 바꿀 수 있음을 알아야 함
                        </li>
                        <li>
                            <strong>인간성 유지:</strong> 어떤 상황에서도 인간으로서의 기본 도덕성을 잃으면 안 됨
                        </li>
                    </ul>
                </div>

                <button onClick={handleReset} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition">
                    다시 시작
                </button>
            </div>
        </div>
    );
}
