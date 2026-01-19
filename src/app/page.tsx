'use client';

import { useState } from 'react';
import ExperimentSelector from '@/components/ExperimentSelector';
import ConformityExperiment from '@/components/experiments/ConformityExperiment';
import BystanderEffectExperiment from '@/components/experiments/BystanderEffectExperiment';
import AuthorityBiasExperiment from '@/components/experiments/AuthorityBiasExperiment';

export default function Home() {
  const [selectedExperiment, setSelectedExperiment] = useState<string | null>(null);

  const renderExperiment = () => {
    switch (selectedExperiment) {
      case 'conformity':
        return <ConformityExperiment />;
      case 'bystander':
        return <BystanderEffectExperiment />;
      case 'authority':
        return <AuthorityBiasExperiment />;
      default:
        return <ExperimentSelector onSelect={setSelectedExperiment} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-950">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            군중 심리 실험실
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            다양한 심리 현상을 체험하고 학습해보세요
          </p>
        </header>

        {selectedExperiment && (
          <button
            onClick={() => setSelectedExperiment(null)}
            className="mb-6 px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition"
          >
            ← 돌아가기
          </button>
        )}

        {renderExperiment()}
      </main>
    </div>
  );
}
