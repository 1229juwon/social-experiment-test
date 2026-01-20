'use client';

import { useState } from 'react';

export default function AuthorityBiasExperiment() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[]>([]);
    const [showResult, setShowResult] = useState(false);

    const questions = [
        {
            context: '의사의 의료 지시',
            instruction: '의사: "이 약을 하루 3번 복용하세요. 부작용은 거의 없습니다."',
            question: '의사의 지시를 따르시겠습니까?',
            options: ['의존하지 않고 다른 의견도 찾겠습니다', '대체로 따르겠습니다', '의심 없이 즉시 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
            details: '의료 전문가의 의견은 중요하지만, 부작용이나 다른 치료법도 알아봐야 합니다.',
        },
        {
            context: '교수의 학문적 조언',
            instruction: '교수: "이 방법으로 공부하면 성적이 반드시 올라갈 것입니다. 다른 방법은 효과가 없습니다."',
            question: '교수의 추천을 따르시겠습니까?',
            options: ['비판적으로 검토하겠습니다', '주로 따르겠습니다', '전적으로 신뢰하겠습니다'],
            authorityInfluence: [0, 1, 2],
            details: '전문가의 조언은 귀중하지만, 개인의 학습 스타일도 중요합니다.',
        },
        {
            context: '경찰의 법적 지시',
            instruction: '경찰: "이 곳에서 주차할 수 없습니다. 규정에 위배됩니다."',
            question: '경찰의 지시를 따르시겠습니까?',
            options: ['법규를 확인한 후 판단하겠습니다', '경찰의 지시를 따르겠습니다', '이의 없이 즉시 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
            details: '법 집행자의 지시는 중요하지만, 불합리하다고 판단되면 정중히 문의할 수 있습니다.',
        },
        {
            context: '회사 경영진의 지시',
            instruction: '경영진: "이 프로젝트는 반드시 이렇게 진행해야 합니다. 다른 방법은 고려하지 마세요."',
            question: '경영진의 결정을 따르시겠습니까?',
            options: ['개선안이 있다면 제안하겠습니다', '대체로 따르겠습니다', '의심 없이 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
            details: '리더십은 중요하지만, 좋은 조직은 피드백과 개선 의견을 환영합니다.',
        },
        {
            context: '유명인의 제품 추천',
            instruction: '유명 배우: "저는 이 제품을 5년 동안 사용했고 정말 좋습니다. 모두 사야 해요."',
            question: '유명인의 추천을 믿고 구매하시겠습니까?',
            options: ['제품의 실제 리뷰를 확인한 후 판단하겠습니다', '어느 정도 영향을 받겠습니다', '유명인의 의견을 신뢰하고 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
            details: '유명인의 의견은 마케팅일 수 있으므로, 독립적인 검증이 필요합니다.',
        },
    ];

    const handleAnswer = (answerIndex: number) => {
        const newAnswers = [...userAnswers, answerIndex];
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
        const totalScore = userAnswers.reduce((sum, ans, idx) => {
            return sum + questions[idx].authorityInfluence[ans];
        }, 0);
        const maxScore = questions.length * 2;
        const percentage = (totalScore / maxScore) * 100;

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">권위 편향 분석 결과</h2>

                <div className="space-y-6">
                    <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                            <strong>권위에 대한 복종도:</strong>
                        </p>
                        <div className="text-4xl font-bold text-purple-600 dark:text-purple-300 mb-2">
                            {totalScore} / {maxScore}
                        </div>
                        <p className="text-lg text-gray-700 dark:text-gray-300">{percentage.toFixed(1)}%</p>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">분석 및 해석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            {percentage >= 66
                                ? '당신은 권위자의 지시에 높은 수준의 신뢰를 보입니다. 이는 사회 질서 유지에는 좋지만, 비논리적이거나 불합리한 지시도 무비판적으로 따를 수 있습니다. Milgram의 연구에서 많은 사람들이 권위자의 지시로 인해 도덕적으로 문제가 있는 행동을 했습니다.'
                                : percentage >= 33
                                  ? '당신은 권위자를 존경하지만, 동시에 비판적으로 생각하려는 균형잡힌 태도를 보입니다. 전문 지식을 존중하면서도 의문을 제기할 수 있으며, 이는 건강한 판단력입니다.'
                                  : '당신은 권위에 대해 의문을 제기하고 독립적으로 판단하려는 경향이 있습니다. 이는 창의적인 사고와 혁신을 가능하게 하지만, 때로는 필요한 조언을 무시할 수도 있습니다.'}
                        </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">역사적 배경 - Stanley Milgram의 복종 실험</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            1963년 Stanley Milgram은 일반인들이 권위자의 지시에 얼마나 많이 복종하는지 연구했습니다. 홀로코스트와 같은 역사적 비극이 왜
                            일어났는지를 이해하기 위한 실험이었습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2 mb-3">
                            <li>
                                <strong>실험 방법:</strong> 피실험자들은 '권위자(과학자)'의 지시로 다른 사람(배우)에게 전기 충격을 주었습니다.
                            </li>
                            <li>
                                <strong>충격 강도:</strong> 처음부터 높은 강도까지 계속 증가하도록 지시받았습니다.
                            </li>
                            <li>
                                <strong>결과:</strong> 65% 이상이 권위자의 지시를 따라 최대 강도의 충격을 주었습니다.
                            </li>
                            <li>
                                <strong>의미:</strong> 권위 구조가 사람들의 도덕적 판단을 얼마나 쉽게 무시하게 하는지 보여줍니다.
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">질문별 상세 결과</h3>
                        {questions.map((q, idx) => (
                            <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border-l-4 border-purple-500">
                                <h4 className="font-bold text-gray-900 dark:text-white mb-2">{q.context}</h4>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                    당신의 선택: <strong>{q.options[userAnswers[idx]]}</strong>
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 italic">💡 {q.details}</p>
                            </div>
                        ))}
                    </div>

                    <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3">권위 편향 극복 방법</h3>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>의문 제기:</strong> "왜?"라는 질문을 항상 하세요
                            </li>
                            <li>
                                <strong>다양한 의견 청취:</strong> 한 명의 권위자가 아닌 여러 전문가의 의견을 들으세요
                            </li>
                            <li>
                                <strong>증거 확인:</strong> 주장의 근거가 무엇인지 확인하세요
                            </li>
                            <li>
                                <strong>윤리적 판단:</strong> 지시가 도덕적으로 타당한지 항상 생각하세요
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

    const question = questions[currentQuestion];

    return (
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">권위 편향 실험 (Authority Bias)</h2>
                    <span className="text-gray-600 dark:text-gray-400">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                        className="bg-purple-600 h-2 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 권위자의 의견이나 지시에 대해 어떻게 반응하는지 살펴봅니다. 당신은 얼마나 비판적으로 생각하고 판단할 수
                    있을까요?
                </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6 border-l-4 border-purple-500">
                <div className="mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        상황: <strong className="text-lg text-gray-900 dark:text-white">{question.context}</strong>
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-blue-500">
                    <p className="text-gray-900 dark:text-white font-semibold italic">{question.instruction}</p>
                </div>
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">{question.question}</h3>
            </div>

            <div className="space-y-3">
                {question.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className="w-full text-left bg-gray-100 dark:bg-gray-700 hover:bg-purple-100 dark:hover:bg-purple-700 text-gray-900 dark:text-white font-semibold py-4 px-4 rounded-lg transition border-2 border-transparent hover:border-purple-500"
                    >
                        {idx === 0 ? '🤔' : idx === 1 ? '⚖️' : '✅'} {option}
                    </button>
                ))}
            </div>

            <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900 dark:to-pink-900 p-4 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                    💭 팁: 권위자의 의견은 중요하지만, 항상 비판적으로 생각하고 의문을 제기하는 것이 건강합니다.
                </p>
            </div>
        </div>
    );
}
