'use client';

import { useState } from 'react';

export default function ConformityExperiment() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [userAnswers, setUserAnswers] = useState<number[]>([]);
    const [showResult, setShowResult] = useState(false);

    const questions = [
        {
            question: '어느 선이 가장 길까요?',
            options: ['A (─────)', 'B (───────)', 'C (────────)'],
            correctAnswer: 2,
            groupAnswer: 1,
            image: '─────  ───────  ────────',
            explanation: 'C가 가장 길지만, 그룹이 B를 선택했습니다.',
        },
        {
            question: '다음 도형은 어떤 모양인가요?',
            options: ['원', '삼각형', '사각형'],
            correctAnswer: 0,
            groupAnswer: 1,
            image: '●',
            explanation: '명확한 원이지만 그룹이 삼각형을 선택했습니다.',
        },
        {
            question: '이 선분의 각도는 몇 도인가요?',
            options: ['45도', '90도', '120도'],
            correctAnswer: 1,
            groupAnswer: 0,
            image: '┐',
            explanation: '정확히 90도이지만 그룹은 45도를 선택했습니다.',
        },
        {
            question: '다음 도형 중 기준선과 가장 비슷한 것은?',
            options: ['짧은 선', '중간 선', '긴 선'],
            correctAnswer: 1,
            groupAnswer: 2,
            image: '기준: ───── 비교: ────  ─────  ──────',
            explanation: '중간 선이 정답이지만 그룹은 긴 선을 선택했습니다.',
        },
        {
            question: '어느 색이 더 밝나요?',
            options: ['검은색', '회색', '흰색'],
            correctAnswer: 2,
            groupAnswer: 1,
            image: '████  ░░░░  ▒▒▒▒',
            explanation: '명백히 흰색이 더 밝지만 그룹은 회색을 선택했습니다.',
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
        const conformityCount = userAnswers.filter((ans, idx) => ans === questions[idx].groupAnswer).length;
        const conformityPercentage = Math.round((conformityCount / questions.length) * 100);

        return (
            <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
                <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">동조 실험 결과</h2>
                <div className="space-y-6">
                    <div className="bg-indigo-50 dark:bg-indigo-900 p-6 rounded-lg">
                        <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                            <strong>동조 횟수:</strong> {conformityCount}/{questions.length}
                        </p>
                        <p className="text-lg text-gray-700 dark:text-gray-300">
                            <strong>동조율:</strong> {conformityPercentage}%
                        </p>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">실험 분석</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                            {conformityCount === 0
                                ? '당신은 집단의 의견에 영향받지 않는 매우 독립적인 사고를 보였습니다. 이는 Asch 실험에서 약 25% 정도의 사람들만 보이는 반응입니다. 당신은 자신의 판단을 신뢰하고 객관적인 근거에 의존하는 경향이 있습니다.'
                                : conformityCount <= 2
                                  ? '당신은 부분적으로 집단의 영향을 받지만 대체로 독립적인 판단을 유지하고 있습니다. 이는 건강한 수준의 비판적 사고를 나타냅니다.'
                                  : conformityCount === questions.length
                                    ? '당신은 집단의 의견을 거의 모두 따르는 강한 동조 경향을 보였습니다. 이는 Asch 실험의 평균적인 결과로, 많은 사람들이 집단 압력에 영향을 받습니다. 이는 불안감이나 사회적 승인에 대한 욕구 때문일 수 있습니다.'
                                    : '당신은 중간 수준의 동조 경향을 보였습니다. 당신은 때로는 독립적으로 생각하지만, 때로는 집단의 의견을 신뢰하는 경향이 있습니다. 이는 매우 일반적인 반응입니다.'}
                        </p>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-900 p-6 rounded-lg">
                        <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">역사적 배경 - Solomon Asch 실험</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-3">
                            1951년 소로몬 애시는 이 실험을 통해 개인의 판단이 집단 압력에 얼마나 영향을 받을 수 있는지를 보여주었습니다. 참가자들은 명백히 틀린
                            답임을 알면서도 집단의 의견을 따랐습니다.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
                            <li>
                                <strong>동조율:</strong> 약 75%의 참가자가 적어도 한 번은 동조했습니다.
                            </li>
                            <li>
                                <strong>원인:</strong> 집단에 속하고 싶은 욕구, 사회적 승인 추구
                            </li>
                            <li>
                                <strong>의미:</strong> 민주주의에서 여론 형성과 의사결정의 중요성 강조
                            </li>
                        </ul>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">질문별 상세 결과</h3>
                        {questions.map((q, idx) => (
                            <div
                                key={idx}
                                className={`border-l-4 pl-4 py-3 rounded ${userAnswers[idx] === q.groupAnswer ? 'border-red-500 bg-red-50 dark:bg-red-900' : 'border-green-500 bg-green-50 dark:bg-green-900'}`}
                            >
                                <p className="text-sm text-gray-600 dark:text-gray-400">질문 {idx + 1}</p>
                                <p className="font-semibold text-gray-900 dark:text-white mb-1">당신의 답: {q.options[userAnswers[idx]]}</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">정답: {q.options[q.correctAnswer]}</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                                    그룹의 답: {q.options[q.groupAnswer]} {userAnswers[idx] === q.groupAnswer ? '✓ 동조' : '✗ 비동조'}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 italic">{q.explanation}</p>
                            </div>
                        ))}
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
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">동조 실험 (Asch Conformity Experiment)</h2>
                    <span className="text-gray-600 dark:text-gray-400">
                        {currentQuestion + 1} / {questions.length}
                    </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    ></div>
                </div>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900 p-4 rounded-lg mb-6 border-l-4 border-yellow-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>💡 실험 설명:</strong> 다른 사람들이 선택한 답이 주어집니다. 그들의 의견에 영향을 받지 않고 객관적인 판단을 할 수 있을까요?
                </p>
            </div>

            <div className="bg-red-50 dark:bg-red-900 p-4 rounded-lg mb-6 border-l-4 border-red-500">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                    <strong>그룹의 답변:</strong> <span className="text-red-600 dark:text-red-300 font-bold">{question.options[question.groupAnswer]}</span>
                </p>
            </div>

            <div className="text-center mb-8">
                <div className="text-5xl font-bold mb-6 font-mono bg-gray-100 dark:bg-gray-700 p-6 rounded-lg">{question.image}</div>
                <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">{question.question}</h3>
            </div>

            <div className="space-y-3">
                {question.options.map((option, idx) => (
                    <button
                        key={idx}
                        onClick={() => handleAnswer(idx)}
                        className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-700 text-gray-900 dark:text-white font-semibold py-4 rounded-lg transition border-2 border-transparent hover:border-indigo-500 text-lg"
                    >
                        {option}
                    </button>
                ))}
            </div>

            <div className="mt-8 bg-blue-50 dark:bg-blue-900 p-4 rounded-lg">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                    💭 팁: 객관적인 정답이 무엇인지 생각하고, 그룹의 의견과 비교해보세요. 그들이 항상 맞을까요?
                </p>
            </div>
        </div>
    );
}
