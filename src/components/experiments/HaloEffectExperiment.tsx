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
      description: '회의 중 한 번도 입을 열지 않았습니다.',
      traits: ['지능', '신뢰성', '친절함'],
    },
    {
      name: '박영희',
      appearance: '평범한',
      description: '훌륭한 아이디어를 제시했습니다.',
      traits: ['지능', '신뢰성', '리더십'],
    },
    {
      name: '이민준',
      appearance: '⭐ 매우 매력적인',
      description: '회의에서 비논리적인 의견만 제시했습니다.',
      traits: ['지능', '신뢰성', '능력'],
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
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
          실험 결과
        </h2>

        <div className="space-y-6">
          <div className="bg-green-50 dark:bg-green-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              평가 비교
            </h3>
            {people.map((person, idx) => (
              <div key={idx} className="mb-4 pb-4 border-b dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {person.appearance} {person.name}
                  </span>
                  <span className="text-2xl font-bold text-green-600 dark:text-green-300">
                    {ratings[idx]}/10
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-blue-50 dark:bg-blue-900 p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">
              하로 효과란?
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              한 가지 긍정적인 특성이 전체 평가에 영향을 미치는 현상입니다.
            </p>
            <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-2">
              <li>외모가 좋으면 능력도 좋다고 평가</li>
              <li>첫 인상이 이후 판단을 좌우</li>
              <li>개별 특성보다 전체 이미지 우선</li>
            </ul>
            <p className="text-gray-700 dark:text-gray-300 mt-4">
              💡 결과: 외모가 좋은 사람들이 더 높은 평가를 받았나요?
            </p>
          </div>

          <button
            onClick={handleReset}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition"
          >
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
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            하로 효과 실험
          </h2>
          <span className="text-gray-600 dark:text-gray-400">
            {currentPerson + 1} / {people.length}
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all"
            style={{ width: `${((currentPerson + 1) / people.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg mb-6">
        <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">
          {person.appearance} {person.name}
        </p>
        <p className="text-gray-600 dark:text-gray-300">
          {person.description}
        </p>
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          다음 특성들을 평가해주세요
        </h3>
        <div className="space-y-4">
          {person.traits.map((trait) => (
            <div key={trait} className="text-gray-700 dark:text-gray-300">
              {trait}: ?/10
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-gray-600 dark:text-gray-300 mb-4 text-center">
          전반적으로 이 사람을 평가해주세요
        </p>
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
