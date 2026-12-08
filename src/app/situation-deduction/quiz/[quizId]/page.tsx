import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { toPublicQuiz } from "@/lib/turtle-quiz";
import { getTurtleQuizById } from "@/lib/turtle-quizzes";
import { QuizPlay } from "./_components/QuizPlay";

/** 서버 컴포넌트: 퀴즈 원본(정답 포함)은 서버에만 두고 공개 정보만 클라이언트로 넘긴다 */
export default async function TurtleQuizPlayPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = await params;
  const quiz = getTurtleQuizById(quizId);

  if (!quiz) {
    return (
      <main className="toss-shell">
        <Card>
          <CardTitle>퀴즈를 찾지 못했어요</CardTitle>
          <CardDescription className="mt-2">
            요청한 문제 ID가 존재하지 않습니다. 퀴즈 목록에서 다시 선택해 주세요.
          </CardDescription>
          <Link href="/situation-deduction/quiz" className="mt-5 inline-block">
            <Button>퀴즈 목록으로</Button>
          </Link>
        </Card>
      </main>
    );
  }

  return <QuizPlay quiz={toPublicQuiz(quiz)} />;
}
