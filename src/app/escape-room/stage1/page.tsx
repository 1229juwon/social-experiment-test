'use client';

import { useEffect } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';

export default function Stage1() {
  useEffect(() => {
    console.log('🔑 KEY: start');
  }, []);

  return (
    <PuzzlePage
      stage={1}
      title="Stage 1: 보이지 않는 시작"
      description="암호를 입력해주세요. 힌트는 여러 곳에 숨겨져 있습니다."
    >
      <div className="space-y-4">
        <div dangerouslySetInnerHTML={{ __html: '<!-- 힌트: console을 확인하세요 -->' }} />
        <p>개발자의 로그를 복구하기 위해 첫 번째 키를 찾아야 합니다.</p>
        <p className="text-sm text-gray-500">💡 힌트: 소스코드를 확인해주세요</p>
      </div>
    </PuzzlePage>
  );
}