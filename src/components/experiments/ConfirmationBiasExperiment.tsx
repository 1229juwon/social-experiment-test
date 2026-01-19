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

    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          실험 결과
        </h2>

        <div className="space-y-6">
          <div className="bg-yellow-50 dark:bg-yellow-900 p-6 rounded-lg">
            <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
              <strong>확인 편향 정도:</strong>
            </p>
            <p className="text-xl font-bold text-yellow-600 dark:text-yellow-300">
              {confirmationBiasCount}/{questions.length}
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              확인 편향이란?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              자신의 믿음과 가정을 확인하는 정보에만 주목하고, 이를 반박하는 정보는 무시하는 경향입니다.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>지지하는 정보만 찾기</li>
              <li>반대되는 정보 무시</li>
              <li>자신의 관점만 강화</li>
            </ul>
            <p className="text-gray-700 dark:text-gray-300 mt-4">
              💡 결과: 주장을 동의한 후 지지하는 정보에만 주목했나요?
            </p>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 rounded-lg transition"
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
            확인 편향 실험
          </h2>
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

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          {question.statement}
        </h3>

        <div className="space-y-4">
          <div className="bg-green-50 dark:bg-green-900 p-4 rounded">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <strong>✓ 이를 지지하는 정보:</strong>
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              {question.supportInfo}
            </p>
          </div>

          <div className="bg-red-50 dark:bg-red-900 p-4 rounded">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              <strong>✗ 이를 반박하는 정보:</strong>
            </p>
            <p className="text-gray-700 dark:text-gray-300">
              {question.refuteInfo}
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {question.question}
        </h3>
      </div>

      <div className="space-y-3">
        <button
          onClick={() => handleAnswer(true)}
          className="w-full bg-green-100 dark:bg-green-900 hover:bg-green-200 dark:hover:bg-green-800 text-green-900 dark:text-green-100 font-semibold py-3 rounded-lg transition border-2 border-green-500"
        >
          네, 동의합니다
        </button>
        <button
          onClick={() => handleAnswer(false)}
          className="w-full bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800 text-red-900 dark:text-red-100 font-semibold py-3 rounded-lg transition border-2 border-red-500"
        >
          아니요, 동의하지 않습니다
        </button>
      </div>
    </div>
  );
}
