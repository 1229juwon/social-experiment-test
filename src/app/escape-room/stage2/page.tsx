'use client';

import { PuzzlePage } from '@/lib/escape-room/puzzle-components';

export default function Stage2() {
  return (
    <>
      <p className="absolute right-0 top-0 text-lg">
        <span style={{ color: '#f5f5f5' }}>h</span><br/>
        <span style={{ color: '#f5f5f5' }}>i</span><br/>
        <span style={{ color: '#f5f5f5' }}>d</span><br/>
      </p>
      <PuzzlePage
        stage={2}
        title="Stage 2: 숨겨진 경로"
        description=""
      >
        <div className="relative min-h-24 space-y-4">
          <div style={{ display: 'none' }}>hidden</div>
        </div>
      </PuzzlePage>
      <p className="absolute left-0 top-150 text-lg">
        <span style={{ color: '#f5f5f5' }}>h</span><br/>
        <span style={{ color: '#f5f5f5' }}>i</span><br/>
        <span style={{ color: '#f5f5f5' }}>d</span><br/>
      </p>
    </>
  );
}