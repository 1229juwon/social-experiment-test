'use client';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

export default function SituationDeductionPage() {
  return (
    <main className="toss-shell"> 
        <div className="max-w-2xl mx-auto">
            {/* Header */}
            <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">
                바다거북스프(Turtle Soup)
            </h1>
            <p className="text-lg text-slate-600">
                창의적인 사고로 이상한 상황의 진실을 풀어보세요
            </p>
            </div>

            {/* What is it */}
            <Card className="mb-6 p-6 bg-white">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">이 게임이 뭔가요?</h2>
            <p className="text-slate-700 leading-relaxed">
                <strong>바다거북스프(Turtle Soup)</strong>는 일반적인 논리나 상식으로는 이해하기 어려운 이상한 상황이 주어지고, 그 상황이 왜 발생했는지 추론해야 하는 창의적 문제 해결 게임입니다.
            </p>
            </Card>

            {/* Example */}
            <Card className="mb-6 p-6 bg-blue-50 border-blue-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">예시</h2>
            <div className="space-y-4">
                <div>
                <p className="font-semibold text-slate-900 mb-2">상황:</p>
                <p className="text-slate-700 italic">
                    &quot;한 남자가 물에 빠진 채로 발견되었다. 그의 곁에는 거북이 등껍질이 있었다. 이 남자는 어떻게 죽었을까?&quot;
                </p>
                </div>
                <div>
                <p className="font-semibold text-slate-900 mb-2">해답:</p>
                <details className="cursor-pointer">
                    <summary className="text-slate-700 hover:text-slate-900">
                    클릭해서 답 보기
                    </summary>
                    <p className="text-slate-700 mt-2 pl-4 border-l-2 border-blue-300">
                    남자는 배에서 떨어져 나갔고, 거북이 등껍질이 구명 보트 역할을 했습니다. 하지만 다른 선원들을 구하기 위해 스스로 떠내려갔습니다.
                    </p>
                </details>
                </div>
            </div>
            </Card>

            {/* How to Play */}
            <Card className="mb-6 p-6 bg-green-50 border-green-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">게임 방법</h2>
            <ol className="space-y-3 text-slate-700">
                <li className="flex gap-3">
                <span className="font-semibold text-green-600 min-w-fit">1단계:</span>
                <span>주어진 이상한 상황을 읽습니다</span>
                </li>
                <li className="flex gap-3">
                <span className="font-semibold text-green-600 min-w-fit">2단계:</span>
                <span>그 상황이 왜 일어났는지 자유롭게 생각하고 가설을 세웁니다</span>
                </li>
                <li className="flex gap-3">
                <span className="font-semibold text-green-600 min-w-fit">3단계:</span>
                <span>정답과 설명을 확인하고, 당신의 추론과 비교합니다</span>
                </li>
                <li className="flex gap-3">
                <span className="font-semibold text-green-600 min-w-fit">4단계:</span>
                <span>다른 문제들로 계속 도전해 보세요</span>
                </li>
            </ol>
            </Card>

            {/* Key Points */}
            <Card className="mb-8 p-6 bg-purple-50 border-purple-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">게임의 특징</h2>
            <ul className="space-y-2 text-slate-700">
                <li className="flex gap-2">
                <span className="text-purple-600 font-bold">•</span>
                <span><strong>창의적 사고:</strong> 상식을 벗어나 자유롭게 생각하세요</span>
                </li>
                <li className="flex gap-2">
                <span className="text-purple-600 font-bold">•</span>
                <span><strong>열린 해석:</strong> 한 가지 정답만 있는 게 아닙니다</span>
                </li>
                <li className="flex gap-2">
                <span className="text-purple-600 font-bold">•</span>
                <span><strong>재미있는 도전:</strong> 예상을 깨는 반전의 재미</span>
                </li>
                <li className="flex gap-2">
                <span className="text-purple-600 font-bold">•</span>
                <span><strong>사고 확장:</strong> 문제 해결 능력과 상상력을 키웁니다</span>
                </li>
            </ul>
            </Card>

            {/* Cautions */}
            <Card className="mb-8 p-6 bg-orange-50 border-orange-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">⚠️ 주의할 점</h2>
            <ul className="space-y-3 text-slate-700">
                <li className="flex gap-3">
                <span className="text-orange-600 font-bold">1.</span>
                <span><strong>절대적인 정답은 없습니다:</strong> 게시된 정답이 유일한 답이 아닙니다. 논리적이고 창의적인 당신의 추론도 충분히 타당할 수 있습니다.</span>
                </li>
                <li className="flex gap-3">
                <span className="text-orange-600 font-bold">2.</span>
                <span><strong>먼저 생각해보세요:</strong> 정답을 바로 보지 말고, 충분히 생각한 후에 답을 확인하는 것이 게임의 재미입니다.</span>
                </li>
                <li className="flex gap-3">
                <span className="text-orange-600 font-bold">3.</span>
                <span><strong>상식을 벗어나세요:</strong> 일반적인 논리와 상식을 무시하고 상상력을 발휘하세요.</span>
                </li>
                <li className="flex gap-3">
                <span className="text-orange-600 font-bold">4.</span>
                <span><strong>즐거운 마음으로:</strong> 정답을 맞추는 것보다 창의적인 생각 과정 자체를 즐기세요.</span>
                </li>
            </ul>
            </Card>

            {/* CTA Button */}
            <div className="text-center">
            <Link href="/situation-deduction/quiz">
                <Button className="px-8 py-3 text-lg">
                게임 시작하기
                </Button>
            </Link>
            </div>
        </div>
    </main>
  );
}
