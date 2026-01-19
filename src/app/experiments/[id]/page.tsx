'use client';

import { Suspense } from 'react';
import { useParams } from 'next/navigation';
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

function LoadingFallback() {
    return (
        <div className="flex items-center justify-center py-12">
            <div className="text-center">
                <div className="mb-4 inline-flex">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-lg">실험을 불러오는 중...</p>
            </div>
        </div>
    );
}

function Breadcrumb({ experimentName }: { experimentName: string }) {
    return (
        <nav className="mb-6 text-sm">
            <ol className="flex items-center gap-2">
                <li>
                    <Link href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        홈
                    </Link>
                </li>
                <li className="text-gray-400">/</li>
                <li>
                    <Link href="/" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        실험
                    </Link>
                </li>
                <li className="text-gray-400">/</li>
                <li className="text-gray-700 dark:text-gray-300 font-semibold">{experimentName}</li>
            </ol>
        </nav>
    );
}

function ExperimentSidebar({
    experiments,
    currentId,
}: {
    experiments: { [key: string]: { name: string; component: React.ComponentType } };
    currentId: string;
}) {
    const experimentEntries = Object.entries(experiments);

    return (
        <aside className="hidden lg:block w-64 bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700 h-fit sticky top-8">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">모든 실험</h2>
            <nav className="space-y-2">
                {experimentEntries.map(([id, { name }]) => (
                    <Link
                        key={id}
                        href={`/experiments/${id}`}
                        className={`block px-4 py-2 rounded-lg transition duration-200 ${
                            currentId === id
                                ? 'bg-indigo-600 text-white font-semibold'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-indigo-100 dark:hover:bg-gray-700'
                        }`}
                    >
                        {name}
                    </Link>
                ))}
            </nav>
        </aside>
    );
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

export default function ExperimentPage() {
    const params = useParams();
    const id = params?.id as string;
    const experiment = experiments[id];

    if (!experiment) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-indigo-950">
                <main className="container mx-auto px-4 py-8">
                    <header className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">실험을 찾을 수 없습니다</h1>
                    </header>
                    <div className="text-center">
                        <Link href="/" className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition">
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
                <header className="mb-8">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">군중 심리 실험실</h1>
                    </div>
                </header>

                <Breadcrumb experimentName={experiment.name} />

                <UserProfile />

                <div className="mb-6 flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="px-4 py-2 bg-gray-700 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg transition duration-200 font-medium"
                    >
                        ← 돌아가기
                    </Link>
                    <div className="text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg">
                        ID: <span className="font-mono text-indigo-600 dark:text-indigo-400">{id}</span>
                    </div>
                </div>

                <div className="flex gap-6">
                    <ExperimentSidebar experiments={experiments} currentId={id} />

                    <div className="flex-1">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-200 dark:border-gray-700">
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{experiment.name}</h2>
                            <Suspense fallback={<LoadingFallback />}>
                                <Component />
                            </Suspense>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
