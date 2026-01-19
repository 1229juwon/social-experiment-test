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
    },
    {
      title: '에펠탑 높이 추정',
      anchor: 300,
      anchorContext: '(참고: 일반적인 건물이 약 30-50m)',
      question: '에펠탑의 높이는 약 몇 미터일까요?',
      actualAnswer: 324,
    },
    {
      title: '세계 인구 추정',
      anchor: 50,
      anchorContext: '(참고: 한국 인구가 약 5000만)',
      question: '현재 세계 인구는 약 몇 억 명일까요?',
      actualAnswer: 80,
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
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          실험 결과
        </h2>

        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                {q.title}
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">앵커</p>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-300">
                    {q.anchor}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">당신의 답</p>
                  <p className="text-xl font-bold text-purple-600 dark:text-purple-300">
                    {userAnswers[idx]}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">정답</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-300">
                    {q.actualAnswer}
                  </p>
                </div>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                오차: {Math.abs(userAnswers[idx] - q.actualAnswer)} ({Math.round((Math.abs(userAnswers[idx] - q.actualAnswer) / q.actualAnswer) * 100)}%)
              </p>
            </div>
          ))}

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              앵커링 효과란?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              처음 제시된 정보나 숫자가 이후 판단의 기준점이 되는 현상입니다.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>앵커에 가까운 답변 제시</li>
              <li>정보 부족할 때 더 강함</li>
              <li>협상, 가격 책정에 영향</li>
            </ul>
            <p className="text-gray-700 dark:text-gray-300 mt-4">
              💡 결과: 주어진 숫자가 당신의 답변에 영향을 미쳤나요?
            </p>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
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
            앵커링 효과 실험
          </h2>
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

      <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg mb-6">
        <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          {question.title}
        </p>
        <p className="text-blue-700 dark:text-blue-300 font-semibold">
          {question.anchorContext}
        </p>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          {question.question}
        </h3>
      </div>

      <div className="mb-6">
        <input
          type="number"
          placeholder="숫자를 입력하세요"
          onChange={(e) => {
            const val = parseInt(e.target.value) || 0;
            if (val > 0) {
              handleAnswer(val);
            }
          }}
          className="w-full px-4 py-3 text-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border-2 border-gray-300 dark:border-gray-600 focus:outline-none focus:border-blue-500"
          min="1"
        />
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          💡 팁: 자신의 지식으로 추정하되, 위의 참고 정보를 고려해보세요.
        </p>
      </div>
    </div>
  );
}
