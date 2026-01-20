'use client';

import { useState } from 'react';

export default function BystanderEffectExperiment() {
    const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
    const [showResult, setShowResult] = useState(false);
    const [currentScenario, setCurrentScenario] = useState(0);

    const scenarios = [
        {
            title: '길에서 넘어진 사람',
            description:
                '한 사람이 길에서 심하게 넘어져서 도움이 필요합니다. 의식은 있고 신음을 하고 있습니다. 주변에 몇 명의 사람이 있을 때 누군가 도움을 줄 확률은?',
            witnesses: [1, 3, 10],
            actualHelpRates: [85, 62, 31],
            details: '실제 실험에서 관찰자가 많을수록 응급상황에 더 느리게 대응했습니다.',
        },
        {
            title: '긴급 의료 상황',
            description:
                '사람이 갑자기 의식을 잃고 쓰러졌습니다. 대기실에 있는 모두가 비명을 들었습니다. 주변에 있는 사람들 수에 따라 5분 내에 도움을 청할 확률은?',
            witnesses: [1, 5, 15],
            actualHelpRates: [90, 55, 20],
            details: '사람이 많을수록 "누군가는 도와주겠지"라는 책임 회피가 발생합니다.',
        },
        {
            title: '소매치기 목격',
            description: '대중적인 장소에서 누군가 지갑을 빼앗으려는 것을 봤습니다. 이를 신고하거나 도움을 주려 할 확률은?',
            witnesses: [1, 4, 8],
            actualHelpRates: [80, 48, 28],
            details: 'Latane과 Darley의 연구에서 관찰자가 많을수록 개입하지 않습니다.',
        },
        {
            title: '화재 발생',
            description: '사무실에 연기가 피어오르는 것을 봤습니다. 다른 사람들도 눈치채고 있습니다. 건물을 빠져나가려고 할 확률은?',
            witnesses: [1, 3, 6],
            actualHelpRates: [75, 40, 12],
            details: '주변 사람들의 침착한 반응이 당신의 행동 결정에 영향을 미칩니다.',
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
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">결과 분석</h2>

                <div className="space-y-6">
                    <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{scenario.title} - 상황 분석</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">주변 사람 수</p>
                                <p className="text-2xl font-bold text-red-600 dark:text-red-300">{witnesses}명</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">실제 도움 확률</p>
                                <p className="text-2xl font-bold text-red-600 dark:text-red-300">{helpRate}%</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">방관자 효과 (Bystander Effect) 설명</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            주변에 다른 사람들이 있을수록 긴급한 상황에서 개인이 도움을 주거나 신고할 가능성이 낮아지는 심리적 현상입니다. 이는 Kitty Genovese
                            살인 사건 이후 광범위하게 연구되었습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>책임 확산(Diffusion of Responsibility):</strong> "다른 사람이 도와주겠지"라고 생각하는 심리
                            </li>
                            <li>
                                <strong>다원무지(Pluralistic Ignorance):</strong> 다른 사람들의 침착함을 보며 상황이 심각하지 않다고 해석
                            </li>
                            <li>
                                <strong>평가 우려(Evaluation Apprehension):</strong> 다른 사람들에게 어떻게 보일까봐 행동하지 않음
                            </li>
                            <li>
                                <strong>사회적 억제(Social Inhibition):</strong> 타인의 존재가 행동을 저해함
                            </li>
                        </ul>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">역사적 배경 - Kitty Genovese 사건</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            1964년 뉴욕에서 Kitty Genovese라는 여성이 자신의 아파트 근처에서 살해당했습니다. 당시 보도에 따르면 38명의 목격자들이 있었으나
                            누구도 도움을 주거나 경찰에 신고하지 않았습니다. 이 사건이 심리학자들의 관심을 끌어 방관자 효과를 체계적으로 연구하게 했습니다.
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 font-semibold">
                            이 실험의 메시지: 긴급한 상황에서는 누군가는 반드시 도와야 한다는 명확한 책임감이 필요합니다.
                        </p>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">방관자 효과 극복하기</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>명확한 책임:</strong> 직접 도움을 주거나 즉시 신고하세요
                            </li>
                            <li>
                                <strong>주도권 가져가기:</strong> 다른 사람을 지목해서 도움을 청하세요 ("저기 분, 경찰 불러주세요")
                            </li>
                            <li>
                                <strong>인식하기:</strong> 방관자 효과를 알면 의식적으로 극복할 수 있습니다
                            </li>
                            <li>
                                <strong>단순하지 않은 상황 의심하기:</strong> 주변이 조용하다고 안전한 것은 아닙니다
                            </li>
                        </ul>
                    </div>

                    <button onClick={handleNext} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg transition">
                        {currentScenario < scenarios.length - 1 ? '다음 시나리오' : '실험 완료'}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">방관자 효과 실험 (Bystander Effect)</h2>
                <span className="text-gray-600 dark:text-gray-400">
                    시나리오 {currentScenario + 1} / {scenarios.length}
                </span>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 긴급한 상황에서 주변에 사람이 많을 때와 적을 때 도움을 줄 확률이 어떻게 달라지는지 살펴봅니다.
                </p>
            </div>

            <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg mb-8 border-l-4 border-red-500">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{scenario.title}</h3>
                <p className="text-gray-900 dark:text-white text-base">{scenario.description}</p>
            </div>

            <div className="space-y-3 mb-8">
                {scenario.witnesses.map((count, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleChoice(idx)}
                        className="w-full text-left bg-gray-100 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-700 text-gray-900 dark:text-white font-semibold py-4 px-4 rounded-lg transition border-2 border-transparent hover:border-red-500"
                    >
                        👥 주변에 <strong className="text-lg">{count}명</strong>이 있을 때
                    </button>
                ))}
            </div>

            <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    💭 팁: 주변에 사람이 많을수록 도움을 줄 확률이 높을까요, 낮을까요? 당신의 직관과 실제 데이터를 비교해보세요.
                </p>
            </div>
        </div>
    );
}
