'use client';

import UserProfile from '@/components/UserProfile';
import ExperimentSelector from '@/components/ExperimentSelector';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-950">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            군중 심리 실험실
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            다양한 심리 현상을 체험하고 학습해보세요
          </p>
        </header>

        <UserProfile />

        <ExperimentSelector />
      </main>
    </div>
  );
}
