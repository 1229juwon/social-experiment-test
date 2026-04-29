'use client';

import { useEffect } from 'react';
import { getCurrentStage } from '@/lib/escape-room/stage-check';
import { useRouter } from 'next/navigation';

export default function EscapeRoomLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/escape-room' || path === '/escape-room/') {
      const currentStage = getCurrentStage();
      if (currentStage <= 7) {
        router.push(`/escape-room/stage${currentStage}`);
      } else {
        router.push('/escape-room/complete');
      }
    }
  }, [router]);

  return <div className="min-h-screen bg-gray-50 py-12">{children}</div>;
}