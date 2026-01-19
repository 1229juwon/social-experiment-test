'use client';

import { useState } from 'react';

export default function AuthorityBiasExperiment() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[]>([]);
    const [showResult, setShowResult] = useState(false);

    const questions = [
        {
            context: '의사의 지시',
            instruction: '의사: "이 약을 하루 3번 복용하세요"',
            question: '의사의 지시를 따르시겠습니까?',
            options: ['따르지 않겠습니다', '확인 후 따르겠습니다', '즉시 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
        },
        {
            context: '교사의 지시',
            instruction: '교사: "이 방법으로 공부하면 성적이 올라갈 것입니다"',
            question: '교사의 추천을 따르시겠습니까?',
            options: ['의문을 가지고 검토하겠습니다', '어느 정도 따르겠습니다', '완전히 따르겠습니다'],
            authorityInfluence: [0, 1, 2],
        },
        {
            context: '경찰의 지시',
            instruction: '경찰: "이 곳에서 주차할 수 없습니다"',
            question: '경찰의 지시를 따르시겠습니까?',
            options: ['이유를 물어봅니다', '지시를 따릅니다', '즉시 따릅니다'],
            authorityInfluence: [0, 1, 2],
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
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">실험 결과</h2>

                <div className="space-y-6">
                    <div className="bg-purple-50 dark:bg-purple-900 p-6 rounded-lg">
                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                            <strong>권위에 대한 복종 점수:</strong>
                        </p>
                        <div className="text-4xl font-bold text-purple-600 dark:text-purple-300 mb-2">
                            {totalScore} / {maxScore}
                        </div>
                        <p className="text-lg text-gray-700 dark:text-gray-300">{percentage.toFixed(1)}%</p>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">분석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            {percentage >= 66
                                ? '당신은 권위자의 지시에 높은 수준의 복종을 보입니다. Milgram의 연구에서 많은 사람들이 권위자의 지시로 인해 비도덕적인 행동을 했습니다.'
                                : percentage >= 33
                                  ? '당신은 권위자를 존중하지만 비판적으로 생각하는 경향이 있습니다. 균형잡힌 태도를 보입니다.'
                                  : '당신은 권위에 대해 의문을 제기하고 독립적으로 판단하려는 경향이 있습니다.'}
                        </p>
                    </div>

                    <div className="bg-red-50 dark:bg-red-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">Milgram의 복종 실험</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            1963년 Stanley Milgram은 권위자의 지시에 얼마나 많은 사람들이 복종하는지 연구했습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>피실험자들은 '권위자'의 지시로 다른 사람에게 전기 충격을 주었습니다</li>
                            <li>충격의 강도를 높이라는 지시를 받았습니다</li>
                            <li>65% 이상이 최대 강도의 충격을 주었습니다</li>
                        </ul>
                    </div>

                    <button onClick={handleReset} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition">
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
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">권위에 대한 복종 실험</h2>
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

            <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
                <div className="mb-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        상황: <strong>{question.context}</strong>
                    </p>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded border-l-4 border-yellow-500">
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
                        className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-purple-100 dark:hover:bg-purple-700 text-gray-900 dark:text-white font-semibold py-3 rounded-lg transition border-2 border-transparent hover:border-purple-500"
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}
