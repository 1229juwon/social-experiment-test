'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';

const quizzes = [
  {
    id: 1,
    title: '물에 빠진 남자',
    subtitle: '고전적인 퍼즐',
    description: '한 남자가 물에 빠진 채로 발견되었다. 그의 곁에는 거북이 등껍질이 있었다. 이 남자는 어떻게 죽었을까?',
    difficulty: 'EASY',
  },
  {
    id: 2,
    title: '자동차의 비정상적인 움직임',
    subtitle: '추리 퍼즐',
    description: '한 남자가 오래된 자동차를 탔다. 그 자동차는 조용했고 매우 천천히 움직였다. 그 남자는 매우 행복했다. 왜?',
    difficulty: 'EASY',
  },
  {
    id: 3,
    title: '병원의 미스터리',
    subtitle: '의학적 상황',
    description: '한 남자가 병원에 입원했다. 의사는 환자가 자신의 아버지가 아니라고 말했다. 환자는 누구일까?',
    difficulty: 'NORMAL',
  },
  {
    id: 4,
    title: '숲속의 발견',
    subtitle: '자연 속의 비밀',
    description: '어떤 남자가 숲에서 죽어있는 상태로 발견되었다. 그의 등에는 등산용 배낭이 있었고, 발 옆에는 닫힌 우산이 있었다. 무슨 일이 일어났을까?',
    difficulty: 'NORMAL',
  },
  {
    id: 5,
    title: '예술가의 작품',
    subtitle: '창의적 사고',
    description: '한 화가가 그림을 완성했다. 사람들은 그 그림을 보고 모두 슬퍼했다. 하지만 화가는 아주 행복했다. 왜?',
    difficulty: 'NORMAL',
  },
  {
    id: 6,
    title: '수심 깊은 문제',
    subtitle: '심오한 퍼즐',
    description: '한 여자가 호텔 방에 있었다. 그녀는 전화를 받았다. 전화를 끊은 후, 그녀는 스스로 목숨을 끊었다. 누가 전화했을까?',
    difficulty: 'HARD',
  },
  {
    id: 7,
    title: '음악회의 악수',
    subtitle: '무서운 이야기',
    description: '한 남자가 음악회에서 연주하고 있었다. 현악기의 현을 팽팽하게 유지하는 무언가가 필요했다. 그것이 무엇일까?',
    difficulty: 'HARD',
  },
  {
    id: 8,
    title: '의문의 죽음',
    subtitle: '범죄 수수께끼',
    description: '한 남자가 방에 앉아 있었다. 문은 잠겨 있었고, 창문은 닫혀 있었다. 그의 곁에는 물 웅덩이와 깨진 의자만 있었다. 무슨 일이 있었을까?',
    difficulty: 'HARD',
  },
];

export default function QuizSelectionPage() {
  return (
    <main className="toss-shell">
      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <Badge tone="blue">바다거북스프</Badge>
        <h1 className="title-xl mt-3 text-foreground">퀴즈를 선택하세요</h1>
        <p className="body-md mt-2 max-w-2xl">
          이상한 상황의 진실을 추론해보세요. 각 퀴즈는 난이도가 다르며, 당신의 창의적인 사고력을 시험해 줄 겁니다.
        </p>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {quizzes.map((quiz) => (
          <Card key={quiz.id} className="flex h-full flex-col">
            <div className="mb-3 flex flex-wrap gap-2">
              <Badge>
                {quiz.difficulty}
              </Badge>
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
                이 문제 풀기
              </Button>
            </Link>
          </Card>
        ))}
      </section>
    </main>
  );
}
