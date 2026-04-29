'use client';

import { useEffect, useState } from 'react';
import { advanceStage, getCurrentStage, validateAnswer } from '@/lib/escape-room/stage-check';
import { useRouter } from 'next/navigation';

interface PuzzlePageProps {
  stage: number;
  title: string;
  description: string;
  children: React.ReactNode;
}

export function PuzzlePage({ stage, title, description, children }: PuzzlePageProps) {
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const currentStage = getCurrentStage();
    if (currentStage !== stage) {
      router.replace(currentStage <= 7 ? `/escape-room/stage${currentStage}` : '/escape-room/complete');
    }
  }, [router, stage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (validateAnswer(stage, answer)) {
      advanceStage(stage, answer);
      setSuccess(true);
      setTimeout(() => {
        if (stage < 7) {
          router.push(`/escape-room/stage${stage + 1}`);
        } else {
          router.push('/escape-room/complete');
        }
      }, 1000);
    } else {
      setError('틀린 답입니다. 다시 시도해주세요.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <div className="space-y-2">
        <div className="text-sm text-gray-500">Stage {stage}/7</div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>

      {children}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="answer" className="block text-sm font-medium mb-1">
            정답 입력
          </label>
          <input
            id="answer"
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="정답을 입력하세요..."
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">정답입니다! 다음 스테이지로 이동합니다...</p>}
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          제출
        </button>
      </form>
    </div>
  );
}