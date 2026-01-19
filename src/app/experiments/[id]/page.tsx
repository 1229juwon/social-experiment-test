'use client';

import { useState } from 'react';
import UserProfile from '@/components/UserProfile';
import ConformityExperiment from '@/components/experiments/ConformityExperiment';
import BystanderEffectExperiment from '@/components/experiments/BystanderEffectExperiment';
import AuthorityBiasExperiment from '@/components/experiments/AuthorityBiasExperiment';
import HaloEffectExperiment from '@/components/experiments/HaloEffectExperiment';
import ConfirmationBiasExperiment from '@/components/experiments/ConfirmationBiasExperiment';
import AnchoringEffectExperiment from '@/components/experiments/AnchoringEffectExperiment';
import FramingEffectExperiment from '@/components/experiments/FramingEffectExperiment';
import StanfordPrisonExperiment from '@/components/experiments/StanfordPrisonExperiment';
import GroupPolarizationExperiment from '@/components/experiments/GroupPolarizationExperiment';
import RiskToleranceExperiment from '@/components/experiments/RiskToleranceExperiment';
import PersonalityTypeExperiment from '@/components/experiments/PersonalityTypeExperiment';
import Link from 'next/link';

interface ExperimentPageProps {
  params: {
    id: string;
  };
}

const experiments: { [key: string]: { name: string; component: React.ComponentType } } = {
  conformity: { name: '동조 실험', component: ConformityExperiment },
  bystander: { name: '방관자 효과', component: BystanderEffectExperiment },
  authority: { name: '권위에 대한 복종', component: AuthorityBiasExperiment },
  halo: { name: '하로 효과', component: HaloEffectExperiment },
  confirmation: { name: '확인 편향', component: ConfirmationBiasExperiment },
  anchoring: { name: '앵커링 효과', component: AnchoringEffectExperiment },
  framing: { name: '프레이밍 효과', component: FramingEffectExperiment },
  stanford: { name: '스탠포드 감옥 실험', component: StanfordPrisonExperiment },
  polarization: { name: '극성화', component: GroupPolarizationExperiment },
  risk: { name: '위험 감수 성향', component: RiskToleranceExperiment },
  personality: { name: '개발자 성격 유형', component: PersonalityTypeExperiment },
};

export default function ExperimentPage({ params }: ExperimentPageProps) {
  const experiment = experiments[params.id];

  if (!experiment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-950">
        <main className="container mx-auto px-4 py-8">
          <header className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              실험을 찾을 수 없습니다
            </h1>
          </header>
          <div className="text-center">
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition"
            >
              홈으로 돌아가기
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const Component = experiment.component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-950">
      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            군중 심리 실험실
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            {experiment.name}
          </p>
        </header>

        <UserProfile />

        <div className="mb-6 flex gap-3">
          <Link
            href="/"
            className="px-4 py-2 bg-gray-700 hover:bg-gray-800 text-white rounded-lg transition"
          >
            ← 돌아가기
          </Link>
          <div className="flex-1 text-right text-sm text-gray-600 dark:text-gray-400">
            URL: /experiments/{params.id}
          </div>
        </div>

        <Component />
      </main>
    </div>
  );
}
