import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { trolleyExperiments } from "@/lib/trolleyTests";

export default function ExperimentsHomePage() {
  return (
    <main className="toss-shell">
      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <Badge tone="blue">Trolley Dilemma Lab</Badge>
        <h1 className="title-xl mt-3 text-foreground">실험 유형을 선택하세요</h1>
        <p className="body-md mt-2 max-w-2xl">
          각 테스트는 3~5문항으로 구성되어 있고, 선택 패턴을 기준으로 당신의
          도덕 판단 성향을 요약해줍니다.
        </p>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {trolleyExperiments.map((experiment) => (
          <Card key={experiment.id} className="flex h-full flex-col">
            <div className="mb-3 flex flex-wrap gap-2">
              {experiment.tags.map((tag) => (
                <Badge key={tag} tone="gray">
                  {tag}
                </Badge>
              ))}
            </div>
            <CardTitle>{experiment.title}</CardTitle>
            <p className="mt-1 text-sm font-medium text-primary-strong">
              {experiment.subtitle}
            </p>
            <CardDescription className="flex-1">
              {experiment.description}
            </CardDescription>

            <Link href={`/experiments/${experiment.id}`} className="mt-5">
              <Button className="w-full" size="lg">
                이 테스트 시작
              </Button>
            </Link>
          </Card>
        ))}

        <Card className="flex h-full flex-col">
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge tone="gray">5성향</Badge>
            <Badge tone="gray">dataset</Badge>
          </div>
          <CardTitle>trolleyTest_sub 기반 테스트</CardTitle>
          <p className="mt-1 text-sm font-medium text-primary-strong">
            공리주의 · 의무론 · 덕 윤리 · 돌봄 윤리 · 사회계약론
          </p>
          <CardDescription className="flex-1">
            trolleyTest_sub.json 시나리오/선택지를 그대로 사용하고, ai_prompt_template로 AI 분석 결과를 생성합니다.
          </CardDescription>

          <Link href="/trolley-sub" className="mt-5">
            <Button className="w-full" size="lg">
              이 테스트 시작
            </Button>
          </Link>
        </Card>
      </section>
    </main>
  );
}