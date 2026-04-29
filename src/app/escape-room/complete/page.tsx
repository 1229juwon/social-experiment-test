'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCookie, getLocalStorage, getSessionStorage } from '@/lib/escape-room/storage';

export default function CompletePage() {
  const router = useRouter();
  const [answers] = useState<Record<string, string>>(() => {
    const stage1 = getCookie('stage1_answer') || '';
    const stage2 = getLocalStorage('stage2_answer') || '';
    const stage3 = getCookie('stage3_answer') || '';
    const stage4 = getSessionStorage('stage4_answer') || '';
    const stage5 = getCookie('stage5_answer') || '';
    const stage6 = getLocalStorage('stage6_answer') || '';
    const stage7 = getCookie('stage7_answer') || '';
    return { stage1, stage2, stage3, stage4, stage5, stage6, stage7 };
  });

  const handleRestart = () => {
    document.cookie.split(';').forEach(cookie => {
      const [name] = cookie.split('=');
      document.cookie = `${name}=;expires=${new Date().toUTCString()};path=/`;
    });
    localStorage.clear();
    sessionStorage.clear();
    router.push('/escape-room');
  };

  return (
    <div className="max-w-2xl mx-auto p-6 text-center space-y-8">
      <h1 className="text-3xl font-bold text-green-600">로그 복구 완료!</h1>
      <p className="text-xl">그는 사라진 것이 아니라, 시스템을 떠난 것이다.</p>
      
      <div className="bg-gray-100 p-6 rounded-lg text-left">
        <h2 className="text-xl font-medium mb-4">복구된 로그:</h2>
        <ul className="space-y-2">
          <li>Stage 1: {answers.stage1}</li>
          <li>Stage 2: {answers.stage2}</li>
          <li>Stage 3: {answers.stage3}</li>
          <li>Stage 4: {answers.stage4}</li>
          <li>Stage 5: {answers.stage5}</li>
          <li>Stage 6: {answers.stage6}</li>
          <li>Stage 7: {answers.stage7}</li>
        </ul>
      </div>

      <button
        onClick={handleRestart}
        className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
      >
        다시 시작하기
      </button>
    </div>
  );
}