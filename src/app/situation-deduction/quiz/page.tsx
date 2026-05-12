import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { turtleQuizzes } from '@/lib/turtle-quizzes';

const difficultyTone = {
  EASY: 'green',
  NORMAL: 'blue',
  HARD: 'amber',
} as const;

export default function QuizSelectionPage() {
  return (
    <main className="toss-shell">
      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <Badge tone="blue">바다거북스프</Badge>
        <h1 className="title-xl mt-3 text-foreground">퀴즈를 선택하세요</h1>
        <p className="body-md mt-2 max-w-2xl">
          예/아니오 질문으로 단서를 좁혀 가며 진실을 찾아보세요. 현재는 실제 판정 로직이 연결된 퀴즈만 먼저 열 수 있습니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge tone="gray">준비된 문제 {turtleQuizzes.length}개</Badge>
          <Badge tone="gray">힌트 제공</Badge>
          <Badge tone="gray">정답 제출 가능</Badge>
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {turtleQuizzes.map((quiz) => (
          <Card key={quiz.id} className="flex h-full flex-col">
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge tone={difficultyTone[quiz.difficulty]}>
                {quiz.difficulty}
              </Badge>
              <Badge tone="gray">힌트 {quiz.hints.length}</Badge>
            </div>
            <CardTitle>{quiz.title}</CardTitle>
            <p className="mt-1 text-sm font-medium text-primary-strong">
              {quiz.subtitle}
            </p>
            <CardDescription className="flex-1">
              {quiz.description}
            </CardDescription>

            <Link href={`/situation-deduction/quiz/${quiz.id}`} className="mt-5">
              <Button className="w-full" size="lg">
                플레이 시작
              </Button>
            </Link>
          </Card>
        ))}
      </section>
    </main>
  );
}
