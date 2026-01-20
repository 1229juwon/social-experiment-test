'use client';

import { useState } from 'react';

export default function AnchoringEffectExperiment() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[]>([]);
    const [showResult, setShowResult] = useState(false);

    const questions = [
        {
            title: '아프리카 면적 추정',
            anchor: 1000,
            anchorContext: '(참고: 미국 면적이 약 1000만 km²)',
            question: '아프리카의 면적은 약 몇 만 km²일까요?',
            actualAnswer: 3000,
            details: '아프리카는 세계에서 두 번째로 큰 대륙입니다.',
        },
        {
            title: '에펠탑 높이 추정',
            anchor: 300,
            anchorContext: '(참고: 일반적인 건물이 약 30-50m)',
            question: '에펠탑의 높이는 약 몇 미터일까요?',
            actualAnswer: 324,
            details: '에펠탑은 파리에서 가장 유명한 랜드마크입니다.',
        },
        {
            title: '세계 인구 추정',
            anchor: 50,
            anchorContext: '(참고: 한국 인구가 약 5000만)',
            question: '현재 세계 인구는 약 몇 억 명일까요?',
            actualAnswer: 80,
            details: '2024년 기준으로 세계 인구는 약 80억 명입니다.',
        },
        {
            title: '에베레스트 높이 추정',
            anchor: 8000,
            anchorContext: '(참고: 비행기 순항 높이가 약 10,000m)',
            question: '에베레스트의 높이는 약 몇 미터일까요?',
            actualAnswer: 8849,
            details: '에베레스트는 세계에서 가장 높은 산입니다.',
        },
        {
            title: '태평양 면적 추정',
            anchor: 100000000,
            anchorContext: '(참고: 대한민국 면적이 약 100,000 km²)',
            question: '태평양의 면적은 약 몇 만 km²일까요?',
            actualAnswer: 16550,
            details: '태평양은 세계에서 가장 큰 대양입니다.',
        },
    ];

    const handleAnswer = (answer: number) => {
        const newAnswers = [...userAnswers, answer];
        setUserAnswers(newAnswers);

        if (currentQuestion < questions.length - 1) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setShowResult(true);
        }
    };

    const handleReset = () => {
        setCurrentQuestion(0);
        setUserAnswers([]);
        setShowResult(false);
    };

    if (showResult) {
        const totalError = questions.reduce((sum, q, idx) => {
            return sum + Math.abs(userAnswers[idx] - q.actualAnswer);
        }, 0);
        const averageErrorPercentage = Math.round((totalError / questions.reduce((sum, q) => sum + q.actualAnswer, 0)) * 100);

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">앵커링 효과 실험 결과</h2>

                <div className="space-y-6">
                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">전체 오차 분석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-2">
                            <strong>평균 오차율:</strong> {averageErrorPercentage}%
                        </p>
                        <p className="text-gray-700 dark:text-gray-300">
                            {averageErrorPercentage < 20
                                ? '정말 뛰어난 추정 능력입니다! 앵커에 영향을 덜 받은 것 같습니다.'
                                : averageErrorPercentage < 50
                                  ? '적당한 추정 능력을 보였습니다. 일부 앵커의 영향이 있는 것으로 보입니다.'
                                  : '상당한 앵커링 효과의 영향을 받았습니다. 이는 정상적인 반응입니다.'}
                        </p>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">질문별 상세 결과</h3>
                        {questions.map((q, idx) => {
                            const error = Math.abs(userAnswers[idx] - q.actualAnswer);
                            const errorPercentage = Math.round((error / q.actualAnswer) * 100);
                            const anchorInfluence = Math.round(((q.anchor - q.actualAnswer) / q.actualAnswer) * 100);
                            return (
                                <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
                                    <h4 className="font-bold text-gray-900 dark:text-white mb-3">{q.title}</h4>
                                    <div className="grid grid-cols-4 gap-3 mb-3">
                                        <div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">제시된 앵커</p>
                                            <p className="text-lg font-bold text-blue-600 dark:text-blue-300">{q.anchor}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">당신의 답</p>
                                            <p className="text-lg font-bold text-purple-600 dark:text-purple-300">{userAnswers[idx]}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">정답</p>
                                            <p className="text-lg font-bold text-green-600 dark:text-green-300">{q.actualAnswer}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600 dark:text-gray-400">오차</p>
                                            <p className="text-lg font-bold text-red-600 dark:text-red-300">{errorPercentage}%</p>
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                                        <p>✗ 앵커 오차: {anchorInfluence}%</p>
                                        <p>💡 {q.details}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">앵커링 효과 분석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            처음 제시된 정보가 우리의 판단에 강력한 영향을 미치는 심리적 현상입니다. 이 실험에서 앞에 제시된 숫자가 당신의 추정을 어느 정도
                            제약했습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-3">
                            <li>
                                <strong>협상에서:</strong> 판매자가 높은 가격부터 제시하는 이유
                            </li>
                            <li>
                                <strong>마케팅에서:</strong> "정가 10만원에서 50% 할인!"이 효과적인 이유
                            </li>
                            <li>
                                <strong>의사결정에서:</strong> 첫 정보가 중요한 이유
                            </li>
                        </ul>
                    </div>

                    <button onClick={handleReset} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition">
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
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">앵커링 효과 실험 (Anchoring Effect)</h2>
                    <span className="text-gray-600 dark:text-gray-400">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 제시된 참고 정보 없이 순수하게 자신의 지식으로 추정해보세요. 참고 정보가 당신의 답을 어떻게 영향할까요?
                </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg mb-6 border-l-4 border-blue-500">
                <p className="text-lg font-bold text-gray-900 dark:text-white mb-3">{question.title}</p>
                <p className="text-blue-700 dark:text-blue-300 font-semibold text-lg">📌 참고: {question.anchorContext}</p>
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">{question.question}</h3>
            </div>

            <div className="mb-6">
                <input
                    type="number"
                    placeholder="숫자를 입력하세요"
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                            const val = parseInt((e.target as HTMLInputElement).value) || 0;
                            if (val > 0) {
                                handleAnswer(val);
                            }
                        }
                    }}
                    onChange={(e) => {
                        const val = parseInt(e.target.value) || 0;
                        if (val > 0 && e.target.value.length >= 3) {
                            setTimeout(() => {
                                if (val > 0) {
                                    handleAnswer(val);
                                }
                            }, 500);
                        }
                    }}
                    className="w-full px-4 py-4 text-2xl text-center bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-blue-500 font-bold"
                    min="1"
                    autoFocus
                />
                <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">숫자를 입력하고 Enter 또는 충분한 자리수를 입력하세요</p>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900 dark:to-cyan-900 p-4 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">💭 팁:</p>
                <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <li>• 참고 정보가 신뢰할 만한지 생각해보세요</li>
                    <li>• 당신의 일반 지식으로 먼저 추정한 후 비교해보세요</li>
                    <li>• 참고 정보가 당신의 답을 얼마나 이끌어갔는지 느껴보세요</li>
                </ul>
            </div>
        </div>
    );
}
