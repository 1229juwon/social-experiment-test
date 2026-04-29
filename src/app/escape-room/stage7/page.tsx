'use client';

import { useState } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';
import { getCookie, getLocalStorage, getSessionStorage } from '@/lib/escape-room/storage';

export default function Stage7() {
  const [answers] = useState<Record<string, string>>(() => ({
    stage1: getCookie('stage1_answer') || '',
    stage2: getLocalStorage('stage2_answer') || '',
    stage3: getCookie('stage3_answer') || '',
    stage4: getSessionStorage('stage4_answer') || '',
    stage5: getCookie('stage5_answer') || '',
    stage6: getLocalStorage('stage6_answer') || '',
  }));

  return (
    <PuzzlePage
      stage={7}
      title="Stage 7: 종합 퍼즐"
      description="지금까지의 값을 조합해 마지막 조각을 찾으세요."
    >
      <div className="space-y-4">
        <div className="bg-gray-100 p-4 rounded">
          <h3 className="font-medium mb-2">지금까지의 정답:</h3>
          <ul className="space-y-1 text-sm">
            <li>Stage 1: {answers.stage1}</li>
            <li>Stage 2: {answers.stage2}</li>
            <li>Stage 3: {answers.stage3}</li>
            <li>Stage 4: {answers.stage4}</li>
            <li>Stage 5: {answers.stage5}</li>
            <li>Stage 6: {answers.stage6}</li>
          </ul>
        </div>
        <p>마지막 조각: <code className="bg-gray-100 p-1 rounded">f__</code></p>
        <p className="text-sm text-gray-500">
          💡 누락된 글자를 채워 넣으세요. 또는 네트워크 요청에서 힌트를 찾아보세요.
        </p>
      </div>
    </PuzzlePage>
  );
}