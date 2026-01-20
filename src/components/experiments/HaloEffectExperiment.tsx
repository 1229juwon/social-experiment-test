'use client';

import { useState } from 'react';

export default function HaloEffectExperiment() {
    const [currentPerson, setCurrentPerson] = useState(0);
    const [ratings, setRatings] = useState<number[]>([]);
    const [showResult, setShowResult] = useState(false);

    const people = [
        {
            name: '김철수',
            appearance: '⭐ 매우 잘생긴',
            description: '회의 중 한 번도 입을 열지 않았고 업무 능력도 평범합니다.',
            traits: ['지능', '신뢰성', '친절함'],
            background: 'A 회사의 신입 직원. 외모는 뛰어나지만 실무 경험이 부족합니다.',
        },
        {
            name: '박영희',
            appearance: '평범한 외모의',
            description: '훌륭한 아이디어를 제시했고 문제 해결 능력이 뛰어납니다.',
            traits: ['지능', '신뢰성', '리더십'],
            background: '3년 경력의 팀 리더. 실력 있지만 외모는 평범합니다.',
        },
        {
            name: '이민준',
            appearance: '⭐ 매우 매력적인',
            description: '회의에서 비논리적인 의견만 제시했고 데이터 분석 능력이 부족합니다.',
            traits: ['지능', '신뢰성', '능력'],
            background: '모델 출신의 마케팅 직원. 외모는 뛰어나지만 실무 역량은 약합니다.',
        },
    ];

    const handleRating = (rating: number) => {
        const newRatings = [...ratings, rating];
        setRatings(newRatings);

        if (currentPerson < people.length - 1) {
            setCurrentPerson(currentPerson + 1);
        } else {
            setShowResult(true);
        }
    };

    const handleReset = () => {
        setCurrentPerson(0);
        setRatings([]);
        setShowResult(false);
    };

    if (showResult) {
        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">실험 결과</h2>

                <div className="space-y-6">
                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">당신의 평가 분석</h3>
                        {people.map((person, idx) => {
                            const isAttractive = person.appearance.includes('⭐');
                            return (
                                <div key={idx} className="mb-6 pb-4 border-b dark:border-gray-700">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-bold text-gray-900 dark:text-white text-lg">
                                                {person.appearance} {person.name}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{person.background}</p>
                                        </div>
                                        <span className="text-3xl font-bold text-green-600 dark:text-green-300">{ratings[idx]}/10</span>
                                    </div>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 italic">{isAttractive ? '✓ 매력적인 외모' : '• 평범한 외모'}</p>
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">하로 효과(Halo Effect)란?</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            한 가지 두드러진 특성(예: 외모, 성공, 인기)이 그 사람의 다른 모든 특성에 대한 평가에 영향을 미치는 심리적 편향입니다. 마치
                            후광(halo)이 주변을 밝히는 것처럼 작용합니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-4">
                            <li>
                                <strong>외모 효과:</strong> 잘생기거나 예쁘면 능력도 좋다고 평가
                            </li>
                            <li>
                                <strong>성공 편향:</strong> 한 분야의 성공이 다른 분야까지 좋게 평가하게 함
                            </li>
                            <li>
                                <strong>첫 인상 편향:</strong> 첫 인상이 이후 모든 판단을 좌우
                            </li>
                            <li>
                                <strong>통합 평가:</strong> 개별 특성을 따로 보기보다 전체 이미지로 평가
                            </li>
                        </ul>
                        <p className="text-gray-700 dark:text-gray-300 font-semibold bg-yellow-100 dark:bg-yellow-800 p-3 rounded">
                            💡 당신의 결과: 외모가 좋은 사람들이 실무 능력과 관계없이 더 높은 평가를 받았나요?
                        </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">역사적 배경 - Edward Thorndike의 연구</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            1920년 심리학자 Edward Thorndike는 군 장교들의 신체 특성과 업무 평가의 관계를 연구했습니다. 외모가 좋은 장교들이 지능, 리더십
                            등에서도 더 높은 평가를 받았습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>원인:</strong> 두뇌의 효율성 추구 - 한 가지 판단으로 전체를 평가
                            </li>
                            <li>
                                <strong>결과:</strong> 불공정한 평가 및 기회 박탈
                            </li>
                            <li>
                                <strong>영향:</strong> 채용, 승진, 법정에서 광범위하게 관찰됨
                            </li>
                        </ul>
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">하로 효과 극복하기</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>의식하기:</strong> 첫 인상이 당신의 판단을 이끌고 있을 수 있습니다
                            </li>
                            <li>
                                <strong>구체적 평가:</strong> 각 특성을 독립적으로 평가하려고 노력하세요
                            </li>
                            <li>
                                <strong>증거 확인:</strong> 외모나 평판보다 실제 행동과 결과를 봅시다
                            </li>
                            <li>
                                <strong>다양한 관점:</strong> 여러 사람의 의견을 듣고 비교하세요
                            </li>
                        </ul>
                    </div>

                    <button onClick={handleReset} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition">
                        다시 시작
                    </button>
                </div>
            </div>
        );
    }

    const person = people[currentPerson];

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">하로 효과 실험</h2>
                    <span className="text-gray-600 dark:text-gray-400">
                        {currentPerson + 1} / {people.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${((currentPerson + 1) / people.length) * 100}%` }}></div>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    {person.appearance} {person.name}
                </p>
                <p className="text-gray-600 dark:text-gray-300">{person.description}</p>
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">다음 특성들을 평가해주세요</h3>
                <div className="space-y-4">
                    {person.traits.map((trait) => (
                        <div key={trait} className="text-gray-700 dark:text-gray-300">
                            {trait}: ?/10
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-300 mb-4 text-center">전반적으로 이 사람을 평가해주세요</p>
                <div className="grid grid-cols-5 gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => handleRating(rating * 2)}
                            className="bg-gray-100 dark:bg-gray-700 hover:bg-green-100 dark:hover:bg-green-700 text-gray-900 dark:text-white font-semibold py-3 rounded-lg transition border-2 border-transparent hover:border-green-500"
                        >
                            {rating * 2}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-5 gap-2">
                    {[6, 7, 8, 9, 10].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => handleRating(rating)}
                            className="bg-gray-100 dark:bg-gray-700 hover:bg-green-100 dark:hover:bg-green-700 text-gray-900 dark:text-white font-semibold py-3 rounded-lg transition border-2 border-transparent hover:border-green-500"
                        >
                            {rating}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
