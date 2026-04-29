'use client';

import { useEffect } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';

export default function Stage5() {
  useEffect(() => {
    fetch('/api/escape-room/hint')
      .then(res => res.json())
      .then(data => console.log('힌트:', data.hint));
  }, []);

  const base64Str = 'd3Jvbmc=';

  return (
    <PuzzlePage
      stage={5}
      title="Stage 5: 인코딩 퍼즐"
      description="인코딩된 문자열을 해석하세요."
    >
      <div className="space-y-4">
        <p>Base64로 인코딩된 문자열:</p>
        <code className="block bg-gray-100 p-4 rounded break-all">{base64Str}</code>
        <p className="text-sm text-gray-500">
          💡 Base64 디코딩을 하거나, 네트워크 탭에서 힌트 요청을 확인해보세요.
        </p>
        <pre className="bg-gray-800 text-white p-4 rounded text-sm">
          {`// 콘솔에서 디코딩:
atob('${base64Str}'); // returns "wrong"`}
        </pre>
      </div>
    </PuzzlePage>
  );
}