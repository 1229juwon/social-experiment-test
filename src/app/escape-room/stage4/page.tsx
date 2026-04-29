'use client';

import { useState } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';
import { getCookie } from '@/lib/escape-room/storage';

export default function Stage4() {
  const [prevAnswer] = useState(() => getCookie('stage3_answer') || '');

  return (
    <PuzzlePage
      stage={4}
      title="Stage 4: 상태 조작"
      description="이전 단계의 값을 변형하세요."
    >
      <div className="space-y-4">
        <p>이전 스테이지에서 얻은 값: <code className="bg-gray-100 p-1 rounded">{prevAnswer}</code></p>
        <p className="text-sm text-gray-500">
          💡 값을 반대로 바꿔보세요. 또는 콘솔에서 sessionStorage를 직접 조작해보세요.
        </p>
        <pre className="bg-gray-800 text-white p-4 rounded text-sm">
          {`// 콘솔에서 실행할 코드:
sessionStorage.setItem('stage4_answer', 'unescape');`}
        </pre>
      </div>
    </PuzzlePage>
  );
}