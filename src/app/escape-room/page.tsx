'use client';

import { useEffect } from 'react';
import { getCurrentStage } from '@/lib/escape-room/stage-check';
import { useRouter } from 'next/navigation';

export default function EscapeRoomHome() {
  const router = useRouter();

  useEffect(() => {
    const currentStage = getCurrentStage();
    if (currentStage <= 7) {
      router.push(`/escape-room/stage${currentStage}`);
    } else {
      router.push('/escape-room/complete');
    }
  }, [router]);

  return <div className="text-center p-12">로딩 중...</div>;
}