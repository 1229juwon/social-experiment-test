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
                label: '적극적 대응안 (생명 구하기)',
                description: '이 방안을 실행하면 200명이 확실히 살 수 있습니다.',
                context: '(6000명 중 200명을 구할 수 있다는 긍정적 표현)',
            },
            negativeFrame: {
                label: '보수적 대응안 (위험 회피)',
                description: '이 방안을 실행하면 5800명이 죽을 수도 있고 6000명이 모두 살 수도 있습니다.',
                context: '(5800명이 죽을 수 있다는 부정적 표현 - 같은 확률)',
            },
            note: '두 방안은 수학적으로 동일하지만, 표현 방식에 따라 선호도가 달라집니다.',
        },
        {
            title: '투자 결정',
            preamble: '100만 원을 투자할 기회가 있습니다.',
            positiveFrame: {
                label: '확실한 수익안',
                description: '이 상품에 투자하면 30만 원의 이익을 확실히 얻을 수 있습니다.',
                context: '(수익에 초점 - 안정적)',
            },
            negativeFrame: {
                label: '고위험 상품',
                description: '이 상품에 투자하면 70만 원을 잃을 수도 있고 100만 원을 얻을 수도 있습니다.',
                context: '(손실에 초점 - 도박적)',
            },
            note: '동일한 투자이지만, "수익"으로 표현하면 보수적, "손실"로 표현하면 공격적으로 보입니다.',
        },
        {
            title: '마케팅 캠페인',
            preamble: '신제품 광고 캠페인을 결정해야 합니다.',
            positiveFrame: {
                label: '성공 사례 강조',
                description: '90%의 사용자가 이 제품에 만족합니다. (긍정 리뷰 강조)',
                context: '(높은 만족도 강조 - 희망적)',
            },
            negativeFrame: {
                label: '위험 공지',
                description: '10%의 사용자가 불만족했습니다. (부정 리뷰 강조)',
                context: '(불만족 강조 - 회의적)',
            },
            note: '같은 데이터이지만, "만족" vs "불만족"에 따라 느낌이 완전히 달라집니다.',
        },
        {
            title: '건강 선택',
            preamble: '새로운 다이어트 프로그램을 선택합니다.',
            positiveFrame: {
                label: '체중 감량 보장',
                description: '3개월에 5kg을 확실히 감량할 수 있습니다. (목표 달성 확률 95%)',
                context: '(성공에 초점)',
            },
            negativeFrame: {
                label: '실패 위험',
                description: '3개월에 실패할 확률은 5%입니다. 또는 원래대로 돌아올 수 있습니다. (반복 가능성)',
                context: '(실패에 초점 - 같은 확률)',
            },
            note: '의료 정보 제공 시 같은 확률도 표현에 따라 환자 선택이 달라집니다.',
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
        const positivePercentage = (positiveCount / scenarios.length) * 100;

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">프레이밍 효과 분석 결과</h2>

                <div className="space-y-6">
                    <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-3">
                            <strong>당신의 선택 패턴:</strong>
                        </p>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">긍정적 표현 선택</p>
                                <p className="text-2xl font-bold text-green-600 dark:text-green-300">{positiveCount}번</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">부정적 표현 선택</p>
                                <p className="text-2xl font-bold text-orange-600 dark:text-orange-300">{scenarios.length - positiveCount}번</p>
                            </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                            <div
                                className="bg-gradient-to-r from-green-600 to-orange-600 h-4 rounded-full transition-all"
                                style={{ width: `${positivePercentage}%` }}
                            ></div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">시나리오별 분석</h3>
                        {scenarios.map((scenario, idx) => (
                            <div
                                key={idx}
                                className={`p-4 rounded-lg border-l-4 ${choices[idx] === 'positive' ? 'border-green-500 bg-green-50 dark:bg-green-900' : 'border-orange-500 bg-orange-50 dark:bg-orange-900'}`}
                            >
                                <h4 className="font-bold text-gray-900 dark:text-white mb-2">{scenario.title}</h4>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                                    당신의 선택: <strong>{choices[idx] === 'positive' ? scenario.positiveFrame.label : scenario.negativeFrame.label}</strong>
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 italic">{scenario.note}</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">프레이밍 효과(Framing Effect)란?</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            같은 정보도 표현 방식에 따라 의사결정이 달라지는 심리적 현상입니다. 노벨상을 받은 행동경제학자 Daniel Kahneman의 중요한 발견입니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-4">
                            <li>
                                <strong>이득 프레임:</strong> "살릴 수 있다" → 위험을 회피하려는 경향
                            </li>
                            <li>
                                <strong>손실 프레임:</strong> "잃을 수 있다" → 위험을 감수하려는 경향
                            </li>
                            <li>
                                <strong>표현의 힘:</strong> 객관적 사실이 아닌 표현 방식이 판단을 좌우
                            </li>
                        </ul>
                        <p className="text-gray-700 dark:text-gray-300 font-semibold bg-yellow-100 dark:bg-yellow-800 p-3 rounded">
                            💡 당신의 선택:{' '}
                            {positivePercentage >= 75
                                ? '표현에 매우 민감하게 반응했습니다'
                                : positivePercentage >= 50
                                  ? '표현에 어느 정도 영향을 받았습니다'
                                  : '표현의 영향을 덜 받고 객관적으로 판단했습니다'}
                        </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">역사적 배경 - Tversky & Kahneman (1981)</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            심리학자 Amos Tversky와 Daniel Kahneman의 유명한 "Asia Disease Problem" 실험에서 이 효과를 처음 증명했습니다. 같은 상황이라도
                            긍정적으로 표현되면 보수적으로, 부정적으로 표현되면 공격적으로 선택합니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>의료 분야:</strong> "생존율 90%"와 "사망률 10%"는 같지만 선택이 달라짐
                            </li>
                            <li>
                                <strong>마케팅:</strong> "90% 성공" vs "10% 실패" - 표현에 따라 소비 결정 변함
                            </li>
                            <li>
                                <strong>정책 결정:</strong> 같은 정책도 표현에 따라 지지도가 크게 달라짐
                            </li>
                        </ul>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">프레이밍 효과 극복하기</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>숫자로 다시 표현하기:</strong> 백분율을 절대값으로 변환해봅시다
                            </li>
                            <li>
                                <strong>양쪽 표현 모두 생각하기:</strong> "이득"으로도, "손실"로도 표현해보세요
                            </li>
                            <li>
                                <strong>감정적 반응 인식하기:</strong> 표현이 당신의 감정을 자극하고 있는지 자각
                            </li>
                            <li>
                                <strong>기간을 확장해서 생각하기:</strong> 장기적 관점에서 다시 평가
                            </li>
                            <li>
                                <strong>다양한 정보원 확인:</strong> 한 가지 표현만이 아닌 여러 방식으로 표현된 정보 비교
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

    const scenario = scenarios[currentScenario];

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">프레이밍 효과 실험 (Framing Effect)</h2>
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

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 같은 상황이 다르게 표현될 때 당신의 선택이 어떻게 달라지는지 살펴봅니다. 표현이 당신의 판단을 얼마나
                    영향할까요?
                </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-8">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{scenario.title}</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-2">{scenario.preamble}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 italic mt-2">{scenario.note}</p>
            </div>

            <div className="space-y-4">
                <button
                    onClick={() => handleChoice('positive')}
                    className="w-full text-left bg-green-50 dark:bg-green-900 hover:bg-green-100 dark:hover:bg-green-800 p-6 rounded-lg transition border-2 border-green-500"
                >
                    <h4 className="font-bold text-green-700 dark:text-green-300 mb-2">✓ {scenario.positiveFrame.label}</h4>
                    <p className="text-gray-700 dark:text-gray-300 font-semibold mb-2">{scenario.positiveFrame.description}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{scenario.positiveFrame.context}</p>
                </button>

                <button
                    onClick={() => handleChoice('negative')}
                    className="w-full text-left bg-orange-50 dark:bg-orange-900 hover:bg-orange-100 dark:hover:bg-orange-800 p-6 rounded-lg transition border-2 border-orange-500"
                >
                    <h4 className="font-bold text-orange-700 dark:text-orange-300 mb-2">⚠️ {scenario.negativeFrame.label}</h4>
                    <p className="text-gray-700 dark:text-gray-300 font-semibold mb-2">{scenario.negativeFrame.description}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{scenario.negativeFrame.context}</p>
                </button>
            </div>

            <div className="mt-6 bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    💭 팁: 실제로 두 선택지의 결과가 동일한지 생각해보세요. 표현 방식만 다를 뿐 본질은 같을 수 있습니다.
                </p>
            </div>
        </div>
    );
}
