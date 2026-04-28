'use client';

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Markdown } from "@/components/Markdown";
import {
  computeTrolleySubResult,
  trolleyTestSubData,
  type EthicalProfileId,
  type TrolleySubAnswerMap,
} from "@/lib/trolleyTestSub";
import { useAiSummary } from "./_hooks/useAiSummary";

type BadgeTone = "blue" | "green" | "amber" | "gray";

const toneByProfile: Record<EthicalProfileId, BadgeTone> = {
  utilitarian: "blue",
  deontological: "amber",
  virtue_ethics: "green",
  care_ethics: "gray",
  contractarian: "gray",
};

function ScoreBars({
  items,
}: {
  items: Array<{ id: EthicalProfileId; name: string; count: number; percent: number }>;
}) {
  return (
    <div className="mt-6 space-y-3">
      {items.map((item) => (
        <div key={item.id}>
          <div className="mb-1 flex items-center justify-between text-sm font-medium">
            <span className="flex items-center gap-2">
              <Badge tone={toneByProfile[item.id]}>{item.name}</Badge>
              <span className="text-foreground">{item.id}</span>
            </span>
            <span className="tabular-nums text-foreground">{item.percent}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-primary" style={{ width: `${item.percent}%` }} />
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>{item.count}회</span>
            <span />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TrolleySubPage() {
  const scenarios = trolleyTestSubData.scenarios;

  const [answers, setAnswers] = useState<TrolleySubAnswerMap>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalQuestions = scenarios.length;
  const answeredCount = Object.keys(answers).length;
  const progress =
    totalQuestions === 0 ? 0 : Math.round((answeredCount / totalQuestions) * 100);

  const isFinished = totalQuestions > 0 && answeredCount === totalQuestions;
  const scenario = scenarios[currentIndex];

  const result = useMemo(() => computeTrolleySubResult(answers), [answers]);

  const resultSignature = useMemo(() => {
    return scenarios
      .map((item) => `${item.id}:${answers[item.id] ?? ""}`)
      .join("|");
  }, [answers, scenarios]);

  const requestKey = isFinished ? `trolley-sub:${resultSignature}` : null;

  const { analysisText, loading: aiLoading, error: aiError } = useAiSummary({
    enabled: isFinished,
    requestKey,
    answers,
  });

  const selectedChoiceId = scenario ? answers[scenario.id] : undefined;

  const selectChoice = (scenarioId: string, choiceId: string) => {
    setAnswers((prev) => ({ ...prev, [scenarioId]: choiceId }));
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, totalQuestions - 1)));
  };

  const movePrevious = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const moveNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, totalQuestions - 1)));
  };

  const resetTest = () => {
    setAnswers({});
    setCurrentIndex(0);
  };

  const topId = result.top?.id ?? null;
  const topProfile = topId ? trolleyTestSubData.ethical_profiles[topId] : null;

  const sortedBreakdown = useMemo(() => {
    return [...result.breakdown]
      .sort((a, b) => b.count - a.count || b.percent - a.percent)
      .map((item) => ({
        id: item.id,
        name: item.name_ko,
        count: item.count,
        percent: item.percent,
      }));
  }, [result.breakdown]);

  return (
    <main className="toss-shell">
      <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge tone="blue">trolleyTest_sub</Badge>
          <Badge tone="gray">{totalQuestions}문항</Badge>
        </div>
        <h1 className="title-xl text-foreground">트롤리 문제 테스트 (5가지 성향)</h1>
        <p className="body-md mt-2 max-w-3xl">{trolleyTestSubData.meta.description}</p>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-sm font-medium text-muted-foreground">
            <span>진행률</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      {!isFinished && scenario && (
        <section className="mt-6">
          <Card>
            <p className="text-sm font-semibold text-primary-strong">
              문항 {currentIndex + 1} / {totalQuestions}
            </p>
            <CardTitle className="mt-1">{scenario.title}</CardTitle>
            <CardDescription className="mt-3 whitespace-pre-line text-[0.96rem] leading-7 text-foreground">
              {scenario.description}
            </CardDescription>

            {scenario.key_ethical_tension ? (
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                <span className="font-semibold text-foreground">핵심 긴장:</span> {scenario.key_ethical_tension}
              </p>
            ) : null}

            <div className="mt-6 grid gap-3">
              {scenario.choices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => selectChoice(scenario.id, choice.id)}
                    className={
                      "rounded-[16px] border p-4 text-left transition-all " +
                      (isSelected
                        ? "border-primary bg-primary-soft"
                        : "border-line bg-surface hover:border-primary/35")
                    }
                  >
                    <p className="text-[1rem] font-semibold text-foreground">{choice.text}</p>
                    {choice.outcome ? (
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{choice.outcome}</p>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="ghost" onClick={movePrevious} disabled={currentIndex === 0}>
                이전 문항
              </Button>
              <Button
                variant="secondary"
                onClick={moveNext}
                disabled={currentIndex === totalQuestions - 1}
              >
                다음 문항
              </Button>
            </div>
          </Card>
        </section>
      )}

      {isFinished && (
        <section className="mt-6 space-y-4">
          <Card>
            <Badge tone="amber">결과</Badge>
            <CardTitle className="mt-3">
              {topProfile
                ? `${topProfile.name_ko} (${topProfile.name_en})`
                : "결과를 계산할 수 없어요"}
            </CardTitle>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {result.classification === "dominant" ? "주요 성향" : "혼합형"}
              {result.top ? ` • ${result.top.id} ${result.top.percent}%` : ""}
              {result.second ? ` · ${result.second.id} ${result.second.percent}%` : ""}
            </p>
            <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
              {topProfile ? topProfile.tendency_description : "선택 기록이 부족합니다."}
            </CardDescription>

            <ScoreBars items={sortedBreakdown} />
          </Card>

          <Card>
            <Badge tone="green">AI 분석</Badge>
            <CardTitle className="mt-3">AI가 선택 패턴을 해석했어요</CardTitle>
            <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
              {aiLoading
                ? "ai_prompt_template 기반으로 분석 중입니다..."
                : "아래 내용은 ai_prompt_template를 사용해 생성된 결과입니다."}
            </CardDescription>

            {aiError && (
              <div className="mt-4 rounded-[16px] border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
                {aiError}
              </div>
            )}

            {aiLoading && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5">
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                <span
                  className="h-2 w-2 animate-bounce rounded-full bg-primary"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="h-2 w-2 animate-bounce rounded-full bg-primary"
                  style={{ animationDelay: "0.3s" }}
                />
                <span className="ml-1 text-xs font-medium text-primary-strong">분석 중</span>
              </div>
            )}

            {!aiLoading && !aiError && analysisText && (
              <div className="mt-4 rounded-[16px] border border-line bg-surface p-4">
                <Markdown content={analysisText} />
              </div>
            )}

            {!aiLoading && !aiError && !analysisText && (
              <p className="mt-4 text-sm text-muted-foreground">AI 응답을 표시할 수 없어요.</p>
            )}
          </Card>

          <Card>
            <CardTitle>다음 액션</CardTitle>
            <CardDescription>다른 유형의 테스트와 비교해 보세요.</CardDescription>
            <div className="mt-5 grid gap-2">
              <Button onClick={resetTest}>같은 테스트 다시하기</Button>
              <Link href="/experiments">
                <Button variant="secondary" className="w-full">
                  다른 유형 선택
                </Button>
              </Link>
              <Link href="/">
                <Button variant="ghost" className="w-full">
                  홈으로 이동
                </Button>
              </Link>
            </div>
          </Card>
        </section>
      )}
    </main>
  );
}
