'use client';

import { useState } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';

export default function Stage6() {
  const [currentHour] = useState<number | null>(() => {
    const hour = new Date().getHours();
    console.log('현재 시간 (시):', hour);
    return hour;
  });

  return (
    <PuzzlePage
      stage={6}
      title="Stage 6: 시간 기반 퍼즐"
      description="현재 시간과 관련된 값을 입력하세요."
    >
      <div className="space-y-4">
        <p>지금 이 시각, 시스템이 기록하는 시간은?</p>
        {currentHour !== null && (
          <p className="text-4xl font-bold text-blue-600">{currentHour}시</p>
        )}
        <p className="text-sm text-gray-500">
          💡 페이지에 표시된 시간을 입력하거나, 콘솔에서 new Date().getHours()를 실행해보세요.
        </p>
      </div>
    </PuzzlePage>
  );
}