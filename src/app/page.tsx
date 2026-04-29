import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { CommunityResultsCard } from "./_components/CommunityResultsCard";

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
          AI 를 활용한 트롤리 딜레마 실험 플랫폼입니다. 세 가지 유형의 테스트로 당신의 도덕적 판단 성향을 분석해보세요.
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
            고전 선로형, 개인 희생형, 사회 정책형의 세 가지 트롤리 딜레마
            테스트를 지원합니다.
          </CardDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="green">고전 선로형</Badge>
            <Badge tone="amber">개인 희생형</Badge>
            <Badge tone="gray">사회 정책형</Badge>
          </div>
        </Card>
        <Card>
          <CardTitle>AI Analysis</CardTitle>
          <CardDescription>
            각 테스트는 AI 분석을 통해 당신의 도덕적 판단 성향을 요약해줍니다.
          </CardDescription>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="green">고전 선로형</Badge>
            <Badge tone="amber">개인 희생형</Badge>
            <Badge tone="gray">사회 정책형</Badge>
          </div>
        </Card>
        <CommunityResultsCard />
        <Card className="sm:col-span-2 lg:col-span-2">
          <CardTitle>사라진 개발자의 로그</CardTitle>
          <CardDescription>
            한 개발자가 갑자기 사라졌고, 그의 웹사이트에는 이상한 흔적만 남아 있다. 웹사이트 내부에 숨겨진 단서를 찾아서 마지막 메시지를 복원해보자.
          </CardDescription>
          <div className="mt-4">
            <Link href="/escape-room">
              <Button variant="secondary">복원하러가기</Button>
            </Link>
          </div>
        </Card>
      </section>  
    </main>
  );
}
