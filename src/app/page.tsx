import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { experiments, personalityTypes } from "@/lib/tests";
import { CommunityResultsCard } from "./_components/CommunityResultsCard";

const BADGE_TONES = ["green", "amber", "gray"] as const;
const FEATURED_EXPERIMENT_COUNT = 3;

export default function Home() {
  return (
    <main className="toss-shell">
      <section className="rounded-[28px] border border-line bg-surface p-6 shadow-lift sm:p-8">
        <div className="mb-4 flex items-center gap-2">
          <Badge tone="blue">Test</Badge>
          <Badge tone="gray">Prototype</Badge>
        </div>
        <h1 className="display-hero text-foreground">
          TrolleyTests: 트롤리 딜레마 실험
        </h1>
        <p className="body-md mt-4 max-w-2xl">
          AI를 활용한 트롤리 딜레마 실험 플랫폼입니다. {experiments.length}가지 주제의 테스트로 당신의 도덕적 판단 성향을 분석해 보세요.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/experiments">
            <Button size="lg">테스트 시작하기</Button>
          </Link>
          <Link href="/experiments">
            <Button variant="secondary" size="lg">
              실험 유형 보기
            </Button>
          </Link>
        </div>
      </section>

      <section className="mt-6 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/**
        <Card>
          <CardTitle>Color</CardTitle>
          <CardDescription>
            primary, surface, line, muted 토큰 기반으로 명확한 대비를
            유지합니다.
          </CardDescription>
          <div className="mt-4 flex gap-2">
            <span className="h-8 w-8 rounded-full bg-primary" />
            <span className="h-8 w-8 rounded-full border border-line bg-surface" />
            <span className="h-8 w-8 rounded-full bg-[#111827]" />
            <span className="h-8 w-8 rounded-full bg-primary-soft" />
          </div>
        </Card>
        */}
        {/**
        <Card>
          <CardTitle>Typography</CardTitle>
          <CardDescription>
            헤딩은 Plus Jakarta Sans 중심의 굵은 위계, 본문은 높은 가독성에
            맞췄습니다.
          </CardDescription>
          <p className="mt-4 text-sm text-muted-foreground">Body / 15.6px / 1.55</p>
          <p className="title-lg mt-1">Title / 20px / 1.3</p>
        </Card>
        */}
        <Card>
          <CardTitle>Experiments</CardTitle>
          <CardDescription>
            고전 선로부터 의료 자원 배분, 미래 세대까지 {experiments.length}가지 주제의
            트롤리 딜레마 테스트를 지원합니다.
          </CardDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            {experiments.slice(0, FEATURED_EXPERIMENT_COUNT).map((experiment, index) => (
              <Badge key={experiment.id} tone={BADGE_TONES[index % BADGE_TONES.length]}>
                {experiment.title}
              </Badge>
            ))}
            {experiments.length > FEATURED_EXPERIMENT_COUNT && (
              <Badge tone="gray">+{experiments.length - FEATURED_EXPERIMENT_COUNT}</Badge>
            )}
          </div>
        </Card>
        <Card>
          <CardTitle>AI Analysis</CardTitle>
          <CardDescription>
            선택을 7개 윤리 축으로 채점하고, AI가 그 선택의 이유를 해석해 줍니다.
          </CardDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="green">7개 윤리 축</Badge>
            <Badge tone="amber">{personalityTypes.length}가지 성향 유형</Badge>
            <Badge tone="gray">AI 해석</Badge>
          </div>
        </Card>
        <CommunityResultsCard />
      </section>
    </main>
  );
}
