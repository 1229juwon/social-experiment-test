'use client';

import { useState } from 'react';

export default function ConformityExperiment() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);

  const questions = [
    {
      question: '어느 선이 가장 길까요?',
      options: ['A', 'B', 'C'],
      correctAnswer: 1,
      groupAnswer: 2, // 그룹이 선택한 오답
      image: '─────  ───────  ────────'
    },
    {
      question: '다음 도형은 어떤 모양인가요?',
      options: ['원', '삼각형', '사각형'],
      correctAnswer: 0,
      groupAnswer: 1,
      image: '●'
    },
    {
      question: '이 선분의 각도는 몇 도인가요?',
      options: ['45도', '90도', '120도'],
      correctAnswer: 1,
      groupAnswer: 0,
      image: '┐'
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
    const conformityCount = userAnswers.filter(
      (ans, idx) => ans === questions[idx].groupAnswer
    ).length;

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          실험 결과
        </h2>
        <div className="space-y-6">
          <div className="bg-indigo-50 dark:bg-indigo-900 p-6 rounded-lg">
            <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
              <strong>동조 횟수:</strong> {conformityCount}/{questions.length}
            </p>
            <p className="text-lg text-gray-700 dark:text-gray-300">
              <strong>동조율:</strong> {Math.round((conformityCount / questions.length) * 100)}%
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              분석
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              {conformityCount === 0
                ? '당신은 집단의 의견에 영향받지 않는 독립적인 사고를 보였습니다. 이는 매우 드문 경우입니다.'
                : conformityCount === questions.length
                ? '당신은 집단의 의견을 따르는 강한 동조 경향을 보였습니다. 이는 Asch 실험의 평균적인 결과입니다.'
                : '당신은 부분적으로 집단의 의견에 영향받는 중간 수준의 동조 경향을 보였습니다.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {questions.map((q, idx) => (
              <div key={idx} className="border-l-4 border-indigo-500 pl-4 py-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">질문 {idx + 1}</p>
                <p className="font-semibold text-gray-900 dark:text-white mb-2">
                  당신의 답: {q.options[userAnswers[idx]]} {userAnswers[idx] === questions[idx].groupAnswer ? '(그룹 의견과 동일)' : ''}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition"
          >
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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            동조 실험
          </h2>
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

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
          다른 사람들이 선택한 답: <strong className="text-red-500">{question.options[question.groupAnswer]}</strong>
        </p>
      </div>

      <div className="text-center mb-8">
        <div className="text-4xl font-bold mb-4 font-mono">
          {question.image}
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          {question.question}
        </h3>
      </div>

      <div className="space-y-3">
        {question.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-indigo-100 dark:hover:bg-indigo-700 text-gray-900 dark:text-white font-semibold py-3 rounded-lg transition border-2 border-transparent hover:border-indigo-500"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
