'use client';

import { useState } from 'react';

export default function ConfirmationBiasExperiment() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState<boolean[]>([]);
    const [showResult, setShowResult] = useState(false);

    const questions = [
        {
            statement: '외향적인 사람은 영업직에 더 적합하다',
            supportInfo: '한 외향적인 사원이 우수한 영업실적을 올렸습니다.',
            refuteInfo: '내향적인 사원이 뛰어난 상담 능력으로 높은 만족도를 받았습니다.',
            question: '이 주장에 동의하시나요?',
        },
        {
            statement: '자주 운동하는 사람은 더 건강하다',
            supportInfo: '규칙적으로 운동하는 사람의 건강검진 결과가 좋았습니다.',
            refuteInfo: '운동을 하지 않지만 건강한 사람도 많고, 과도한 운동으로 부상당하는 사람도 있습니다.',
            question: '이 주장에 동의하시나요?',
        },
        {
            statement: '나이가 많은 사람이 더 지혜롭다',
            supportInfo: '많은 나이 든 사람들이 좋은 조언을 해줍니다.',
            refuteInfo: '나이와 무관하게 지혜로운 사람과 그렇지 않은 사람이 있습니다.',
            question: '이 주장에 동의하시나요?',
        },
        {
            statement: '새로운 기술을 빨리 배우는 개발자가 더 능력 있다',
            supportInfo: 'AI, 클라우드 등 최신 기술을 빨리 습득한 개발자들이 높은 평가를 받습니다.',
            refuteInfo: '기본기가 탄탄하고 문제 해결 능력이 뛰어난 개발자가 실무에서는 더 중요합니다. 새 기술 도입이 항상 좋은 결과로 이어지지는 않습니다.',
            question: '이 주장에 동의하시나요?',
        },
    ];

    const handleAnswer = (answer: boolean) => {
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
        const confirmationBiasCount = userAnswers.filter((ans) => ans === true).length;
        const biasPercentage = (confirmationBiasCount / questions.length) * 100;

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">확인 편향 분석 결과</h2>

                <div className="space-y-6">
                    <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg">
                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                            <strong>당신의 동의 횟수:</strong>
                        </p>
                        <p className="text-4xl font-bold text-yellow-600 dark:text-yellow-300 mb-2">
                            {confirmationBiasCount}/{questions.length}
                        </p>
                        <p className="text-lg text-gray-700 dark:text-gray-300">
                            <strong>확인 편향 정도:</strong> {biasPercentage.toFixed(0)}%
                        </p>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">확인 편향(Confirmation Bias) 분석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            {biasPercentage >= 75
                                ? '당신은 제시된 주장에 매우 높은 수준으로 동의했습니다. 이는 강한 확인 편향을 시사합니다. 처음부터 지지하는 정보에 더 많은 가중치를 두었을 가능성이 높습니다.'
                                : biasPercentage >= 50
                                  ? '당신은 절반 이상의 주장에 동의했습니다. 중간 정도의 확인 편향을 보이고 있습니다. 반박 정보가 충분하지 않다고 생각했을 수도 있습니다.'
                                  : biasPercentage >= 25
                                    ? '당신은 제시된 주장에 부분적으로만 동의했습니다. 비판적인 사고력을 유지하고 있습니다. 반박 정보도 충분히 고려했습니다.'
                                    : '당신은 대부분의 주장에 동의하지 않았습니다. 매우 낮은 수준의 확인 편향을 보이며, 지지와 반박 정보를 균형있게 검토했습니다.'}
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mt-3">
                            <li>
                                <strong>자신의 믿음을 확인하려는 정보만 주목:</strong> 지지하는 정보에 집중
                            </li>
                            <li>
                                <strong>반대되는 정보 평가 절하:</strong> 반박 정보의 중요성 무시
                            </li>
                            <li>
                                <strong>선택적 기억:</strong> 지지 정보는 잘 기억하고 반박 정보는 잊음
                            </li>
                            <li>
                                <strong>해석의 유연성:</strong> 같은 정보도 자신의 믿음에 맞게 해석
                            </li>
                        </ul>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">역사적 배경 및 연구</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            확인 편향은 가장 보편적인 인지 편향 중 하나입니다. 심리학자 Peter Wason과 Lee Ross의 연구에서 사람들이 자신의 가설을 검증하려는
                            정보만 찾는 경향을 발견했습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>과학적 문제:</strong> 과학자도 자신의 가설을 확인하는 데이터에 더 집중
                            </li>
                            <li>
                                <strong>정치적 영향:</strong> 자신의 정치관을 확인하는 뉴스만 선택해서 읽음
                            </li>
                            <li>
                                <strong>의료 결정:</strong> 원하는 진단을 확인하는 증상만 기억함
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">질문별 분석</h3>
                        {questions.map((q, idx) => (
                            <div
                                key={idx}
                                className={`p-4 rounded-lg border-l-4 ${userAnswers[idx] ? 'border-green-500 bg-green-50 dark:bg-green-900' : 'border-red-500 bg-red-50 dark:bg-red-900'}`}
                            >
                                <p className="font-bold text-gray-900 dark:text-white mb-1">
                                    {idx + 1}. {q.statement}
                                </p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    당신의 선택: <strong>{userAnswers[idx] ? '동의함' : '동의하지 않음'}</strong>
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">확인 편향 극복하기</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>반대 의견 적극 찾기:</strong> 의도적으로 다른 관점의 정보를 찾으세요
                            </li>
                            <li>
                                <strong>비판적 질문하기:</strong> "이것이 정말 맞나?" "반대 증거는 뭐가 있을까?"
                            </li>
                            <li>
                                <strong>다양한 정보원 활용:</strong> 한 가지 관점만 보지 말고 여러 견해를 비교
                            </li>
                            <li>
                                <strong>증거의 품질 평가:</strong> 지지와 반박 정보를 같은 기준으로 평가
                            </li>
                            <li>
                                <strong>전문가와 토론:</strong> 다른 전문가의 관점을 경청하세요
                            </li>
                        </ul>
                    </div>

                    <button onClick={handleReset} className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 rounded-lg transition">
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
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">확인 편향 실험 (Confirmation Bias)</h2>
                    <span className="text-gray-600 dark:text-gray-400">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                        className="bg-yellow-600 h-2 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 각 주장에 대해 지지하는 정보와 반박하는 정보가 제시됩니다. 당신의 판단이 어느 쪽 정보에 더 영향을 받는지
                    살펴봅시다.
                </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{question.statement}</h3>

                <div className="space-y-4">
                    <div className="bg-green-50 dark:bg-green-900 p-4 rounded border-l-4 border-green-500">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <strong>✓ 이를 지지하는 정보:</strong>
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 font-semibold">{question.supportInfo}</p>
                    </div>

                    <div className="bg-red-50 dark:bg-red-900 p-4 rounded border-l-4 border-red-500">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            <strong>✗ 이를 반박하는 정보:</strong>
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 font-semibold">{question.refuteInfo}</p>
                    </div>
                </div>
            </div>

            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{question.question}</h3>
            </div>

            <div className="space-y-3">
                <button
                    onClick={() => handleAnswer(true)}
                    className="w-full text-left bg-green-100 dark:bg-green-900 hover:bg-green-200 dark:hover:bg-green-800 text-green-900 dark:text-green-100 font-semibold py-4 px-4 rounded-lg transition border-2 border-green-500"
                >
                    ✓ 네, 동의합니다
                </button>
                <button
                    onClick={() => handleAnswer(false)}
                    className="w-full text-left bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 text-red-900 dark:text-red-100 font-semibold py-4 px-4 rounded-lg transition border-2 border-red-500"
                >
                    ✗ 아니요, 동의하지 않습니다
                </button>
            </div>

            <div className="mt-6 bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    💭 팁: 두 가지 정보를 모두 고려하고, 어느 쪽이 더 충분한 증거를 제시하고 있는지 생각해보세요.
                </p>
            </div>
        </div>
    );
}
