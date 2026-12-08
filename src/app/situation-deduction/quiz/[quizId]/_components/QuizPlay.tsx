'use client';

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { postJson } from "@/lib/http";
import {
  createQuizSession,
  restoreQuizSession,
  type Hint,
  type JudgeLabel,
  type PublicTurtleQuiz,
  type QuizSession,
} from "@/lib/turtle-quiz";

type AskResponse = {
  session: QuizSession;
  result: {
    label: JudgeLabel;
    message: string;
    relatedFactIds?: string[];
    isFullSolution?: boolean;
  };
};

type SolveResponse = {
  solved: boolean;
  message: string;
  matchedFactIds?: string[];
  session: QuizSession;
  /** 정답일 때만 포함 */
  solution?: string;
};

type HintResponse = {
  session: QuizSession;
  hint?: Hint;
};

type RevealResponse = {
  solution: string;
};

type ActivityItem =
  | {
      id: string;
      type: "question";
      question: string;
      label: JudgeLabel;
      message: string;
    }
  | {
      id: string;
      type: "hint";
      level: number;
      message: string;
    }
  | {
      id: string;
      type: "solve";
      attempt: string;
      solved: boolean;
      message: string;
    };

const labelTone: Record<JudgeLabel, "blue" | "green" | "amber" | "gray"> = {
  YES: "green",
  NO: "gray",
  IRRELEVANT: "amber",
  AMBIGUOUS: "amber",
  INVALID: "amber",
  FORBIDDEN: "amber",
};

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 정답·사실·힌트 원문은 클라이언트 번들에 넣지 않는다.
 * 힌트와 해설은 /api/turtle-quiz 의 hint / reveal 액션으로 필요할 때 받아 온다.
 */
export function QuizPlay({ quiz }: { quiz: PublicTurtleQuiz }) {
  const [session, setSession] = useState<QuizSession>(() => createQuizSession(quiz.id));
  const [input, setInput] = useState("");
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [solution, setSolution] = useState<string | null>(null);

  const canInteract = !session.solved && !revealed;
  const hasMoreHints = session.usedHintLevels.length < quiz.hintCount;

  const appendActivity = (item: ActivityItem) => {
    setActivity((current) => [...current, item]);
  };

  const resetQuiz = () => {
    setSession(createQuizSession(quiz.id));
    setInput("");
    setActivity([]);
    setError(null);
    setRevealed(false);
    setSolution(null);
  };

  const handleAsk = async () => {
    if (!canInteract || isBusy || !input.trim()) return;

    setError(null);
    setIsBusy(true);

    try {
      const response = await postJson<AskResponse>("/api/turtle-quiz", {
        action: "ask",
        quizId: quiz.id,
        session,
        question: input,
      });

      setSession(restoreQuizSession(response.session, quiz.id));
      appendActivity({
        id: makeId(),
        type: "question",
        question: input.trim(),
        label: response.result.label,
        message: response.result.message,
      });
      setInput("");
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "질문을 처리하지 못했습니다.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleHint = async () => {
    if (!canInteract || isBusy) return;

    if (!hasMoreHints) {
      appendActivity({
        id: makeId(),
        type: "hint",
        level: session.usedHintLevels.length,
        message: "더 이상 남은 힌트가 없어요. 지금까지의 단서를 연결해 보세요.",
      });
      return;
    }

    setError(null);
    setIsBusy(true);
    try {
      const response = await postJson<HintResponse>("/api/turtle-quiz", {
        action: "hint",
        quizId: quiz.id,
        session,
      });
      setSession(restoreQuizSession(response.session, quiz.id));
      if (response.hint) {
        appendActivity({
          id: makeId(),
          type: "hint",
          level: response.hint.level,
          message: response.hint.text,
        });
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "힌트를 불러오지 못했습니다.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleReveal = async () => {
    if (isBusy) return;

    setError(null);
    setIsBusy(true);
    try {
      const response = await postJson<RevealResponse>("/api/turtle-quiz", {
        action: "reveal",
        quizId: quiz.id,
      });
      setSolution(response.solution);
      setRevealed(true);
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "해설을 불러오지 못했습니다.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleSolve = async () => {
    if (isBusy || !input.trim()) return;

    setError(null);
    setIsBusy(true);

    try {
      const response = await postJson<SolveResponse>("/api/turtle-quiz", {
        action: "solve",
        quizId: quiz.id,
        session,
        attempt: input,
      });

      setSession(restoreQuizSession(response.session, quiz.id));
      setRevealed(response.solved);
      if (response.solution) {
        setSolution(response.solution);
      }
      appendActivity({
        id: makeId(),
        type: "solve",
        attempt: input.trim(),
        solved: response.solved,
        message: response.message,
      });
      if (response.solved) {
        setInput("");
      }
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : "정답 판정을 처리하지 못했습니다.");
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <main className="toss-shell">
      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge tone="blue">Turtle Quiz</Badge>
            <h1 className="title-xl mt-3 text-foreground">{quiz.title}</h1>
            <p className="mt-2 text-sm font-medium text-primary-strong">{quiz.subtitle}</p>
            <p className="body-md mt-3 max-w-3xl whitespace-pre-line">{quiz.prompt}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="gray">질문 {session.questions.length}</Badge>
            <Badge tone="gray">힌트 {session.usedHintLevels.length}</Badge>
            <Badge tone={session.solved ? "green" : "blue"}>
              {session.solved ? "해결 완료" : "진행 중"}
            </Badge>
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <Card>
            <CardTitle>질문하고 정답 맞히기</CardTitle>
            <CardDescription className="mt-2">
              질문하거나 정답을 제출하세요.
            </CardDescription>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={(session.solved && !revealed) || isBusy}
              placeholder="예/아니오로 답할 수 있는 질문을 입력하세요. 추리가 끝났다면 정답 제출을 누르세요."
              className="mt-4 min-h-28 w-full rounded-[16px] border border-line bg-white px-4 py-3 text-[0.96rem] text-foreground outline-none transition focus:border-primary"
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={handleAsk} disabled={!input.trim() || !canInteract || isBusy}>
                {isBusy ? "질문 확인 중..." : "질문 보내기"}
              </Button>
              <Button onClick={handleSolve} disabled={!input.trim() || session.solved || isBusy}>
                {isBusy ? "판정 중..." : "정답 제출"}
              </Button>
              <Button
                variant="secondary"
                onClick={handleHint}
                disabled={!canInteract || isBusy}
              >
                {hasMoreHints ? `힌트 ${session.usedHintLevels.length + 1} 보기` : "힌트 소진"}
              </Button>
              <Button
                variant="secondary"
                onClick={handleReveal}
                disabled={session.solved || revealed || isBusy}
              >
                포기
              </Button>
              <Button variant="ghost" onClick={resetQuiz}>
                다시 시작
              </Button>
            </div>
          </Card>

          {error ? (
            <Card className="border-danger/20 bg-[#fff5f6]">
              <p className="text-sm font-semibold text-danger">{error}</p>
            </Card>
          ) : null}

          <Card>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>진행 기록</CardTitle>
              <Badge tone="gray">{activity.length}개 이벤트</Badge>
            </div>

            {activity.length === 0 ? (
              <CardDescription className="mt-3">
                아직 기록이 없어요. 질문을 던지거나 힌트를 열어 단서를 쌓아 보세요.
              </CardDescription>
            ) : (
              <div className="mt-4 space-y-3">
                {activity.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-[16px] border border-line bg-[#f8fbff] p-4"
                  >
                    {item.type === "question" ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="gray">질문</Badge>
                          <Badge tone={labelTone[item.label]}>{item.label}</Badge>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">{item.question}</p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.message}</p>
                      </>
                    ) : null}

                    {item.type === "hint" ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="blue">힌트 {item.level}</Badge>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.message}</p>
                      </>
                    ) : null}

                    {item.type === "solve" ? (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="gray">정답 제출</Badge>
                          <Badge tone={item.solved ? "green" : "amber"}>
                            {item.solved ? "정답" : "재도전"}
                          </Badge>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">{item.attempt}</p>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.message}</p>
                      </>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardTitle>플레이 팁</CardTitle>
            <div className="mt-3 space-y-3 text-sm leading-6 text-muted-foreground">
              <p>정답을 바로 묻기보다, 인물·장소·원인처럼 큰 축부터 좁히는 질문이 유리합니다.</p>
              <p>열린 질문보다는 예/아니오로 답할 수 있는 문장 한 개가 가장 잘 작동합니다.</p>
              <p>기록을 보며 이미 확인한 단서를 연결하면 마지막 추리가 훨씬 쉬워집니다.</p>
            </div>
          </Card>

          {(revealed || session.solved) && solution && (
            <Card className="border-[#d9ecff] bg-[#f5faff]">
              <Badge tone="blue">해설</Badge>
              <CardTitle className="mt-3">문제의 진실</CardTitle>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-foreground">
                {solution}
              </p>
            </Card>
          )}

          <Card>
            <CardTitle>다른 문제 보기</CardTitle>
            <CardDescription className="mt-2">
              준비된 다른 바다거북스프 문제도 이어서 플레이할 수 있습니다.
            </CardDescription>
            <Link href="/situation-deduction/quiz" className="mt-4 inline-block">
              <Button variant="secondary">퀴즈 목록으로</Button>
            </Link>
          </Card>
        </div>
      </section>
    </main>
  );
}
