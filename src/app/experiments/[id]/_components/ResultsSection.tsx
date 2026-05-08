import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { AIAnalysis } from "@/lib/ai/summarize";
import {
  type MoralAxis,
  getAxisLabel,
  getProfileDescription,
  type Experiment,
} from "@/lib/tests";
import {
  countDominantAxisSelections,
  type ExperimentResult,
  type SelectedAnswer,
} from "../_lib/result";
import { buildNarrativeProfile } from "../_lib/narrative";

type ResultsSectionProps = {
  experiment: Experiment;
  result: ExperimentResult;
  aiSummary: string | null;
  aiAnalysis: AIAnalysis | null;
  aiLoading: boolean;
  aiError: string | null;
  onReset: () => void;
};

type DisplayAxis = ExperimentResult["percentages"][number] & {
  interpretation: string | null;
};

const axisTone: Record<MoralAxis, "blue" | "green" | "amber"> = {
  utilitarian: "blue",
  deontological: "amber",
  virtue: "green",
  care: "green",
  autonomy: "amber",
  justice: "blue",
  sanctity: "amber",
};

function formatDominanceLabel(topPercent: number, gap: number) {
  if (topPercent >= 60 && gap >= 18) return "뚜렷한 성향";
  if (gap <= 8) return "균형형";
  return "혼합형";
}

function getSortedByPercent(items: Array<{ axis: MoralAxis; percent: number; score: number }>) {
  return [...items].sort((a, b) => b.percent - a.percent || b.score - a.score);
}

function AxisScoreBars({ items, loading }: { items: DisplayAxis[]; loading: boolean }) {
  return (
    <div className="mt-6 space-y-3">
      {items.map((item) => (
        <div key={item.axis}>
          <div className="mb-1 flex items-center justify-between text-sm font-medium">
            <span>{getAxisLabel(item.axis)}</span>
            <span className="tabular-nums">{item.percent}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-primary" style={{ width: `${item.percent}%` }} />
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
            <span>{item.score}점 누적</span>
            {item.interpretation && !loading ? <span>{item.interpretation}</span> : <span />}
          </div>
        </div>
      ))}
    </div>
  );
}

function buildFallbackInsightLines(result: ExperimentResult) {
  const sorted = getSortedByPercent(result.percentages);
  const top = sorted[0];
  const second = sorted[1];
  const gap = top && second ? top.percent - second.percent : 0;
  const dominance = formatDominanceLabel(top?.percent ?? 0, gap);

  const dominantCounts = countDominantAxisSelections(result.selectedAnswers);
  const dominantCount = Math.min(result.totalQuestions, dominantCounts[result.topAxis]);

  const lines: string[] = [
    `${dominance} 패턴이 보입니다. 가장 높은 기준은 ${getAxisLabel(result.topAxis)}입니다.`,
    `총 ${result.totalQuestions}문항 중 ${dominantCount}문항에서 ${getAxisLabel(result.topAxis)} 관점이 가장 강하게 반영되는 선택을 했어요.`,
  ];

  if (second) {
    lines.push(`두 번째로 높은 기준은 ${getAxisLabel(second.axis)} (${second.percent}%)입니다.`);
  }

  return lines;
}

function AnswerBreakdown({ answers }: { answers: SelectedAnswer[] }) {
  return (
    <div className="mt-4 grid gap-3">
      {answers.map((answer, index) => (
        <div key={answer.questionId} className="rounded-[16px] border border-line bg-surface p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gray">문항 {index + 1}</Badge>
            <p className="text-sm font-semibold text-foreground">{answer.questionTitle}</p>
          </div>

          <p className="mt-2 text-sm font-semibold text-foreground">{answer.choiceTitle}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{answer.choiceDetail}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.keys(axisTone) as MoralAxis[]).map((axis) => (
              <Badge key={axis} tone={axisTone[axis]}>
                {getAxisLabel(axis)} +{answer.scores[axis] ?? 0}
              </Badge>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ResultsSection({
  experiment,
  result,
  aiSummary,
  aiAnalysis,
  aiLoading,
  aiError,
  onReset,
}: ResultsSectionProps) {
  const isAiReady = Boolean(aiAnalysis && !aiLoading && !aiError);
  const narrativeFallback = buildNarrativeProfile(experiment.id, result.selectedAnswers);

  const displayPercentages: DisplayAxis[] = result.percentages.map((item) => {
    const aiAxis = aiAnalysis?.axisInsights.find((insight) => insight.axis === item.axis);
    return {
      ...item,
      percent: aiAxis?.percent ?? item.percent,
      interpretation: aiAxis?.interpretation ?? null,
    };
  });

  const sorted = getSortedByPercent(displayPercentages);
  const top = sorted[0];
  const second = sorted[1];
  const gap = top && second ? top.percent - second.percent : 0;
  const dominanceLabel = formatDominanceLabel(top?.percent ?? 0, gap);

  const insightLines =
    aiAnalysis?.detailed?.length && !aiLoading
      ? aiAnalysis.detailed
      : buildFallbackInsightLines(result);

  const decisionStyle =
    aiAnalysis?.decisionStyle && !aiLoading
      ? aiAnalysis.decisionStyle
      : getProfileDescription(result.topAxis);

  const recommendation =
    aiAnalysis?.recommendation && !aiLoading
      ? aiAnalysis.recommendation
      : "상반된 유형의 테스트를 추가로 진행해 판단 기준의 일관성을 비교해 보세요.";

  return (
    <section className="mt-6 space-y-4">
      <Card>
        <Badge tone="amber">핵심 발견</Badge>
        <CardTitle className="mt-3">
          {isAiReady
            ? aiAnalysis!.coreDiscovery.profileName
            : narrativeFallback?.profileName ?? "AI가 핵심 발견을 정리하고 있어요"}
        </CardTitle>
        <p className="mt-2 text-sm font-semibold text-foreground">
          {isAiReady
            ? aiAnalysis!.coreDiscovery.headline
            : aiLoading
              ? "분석 중"
              : dominanceLabel}
        </p>

        <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
          {isAiReady
            ? aiAnalysis!.coreDiscovery.summary
            : aiLoading
              ? "AI가 선택 기록을 바탕으로 핵심 발견을 생성하고 있어요..."
              : narrativeFallback?.summary ?? getProfileDescription(result.topAxis)}
        </CardDescription>

        {aiLoading && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5">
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

        {aiError && <p className="mt-2 text-sm text-danger">AI 분석 오류: {aiError}</p>}

        {isAiReady && aiAnalysis!.coreDiscovery.keyFindings.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm leading-6 text-foreground">
            {aiAnalysis!.coreDiscovery.keyFindings.slice(0, 4).map((line, index) => (
              <li key={`${index}-${line}`}>• {line}</li>
            ))}
          </ul>
        )}

        {!isAiReady && !aiLoading && narrativeFallback?.keyFindings?.length ? (
          <ul className="mt-4 space-y-2 text-sm leading-6 text-foreground">
            {narrativeFallback.keyFindings.slice(0, 4).map((line, index) => (
              <li key={`${index}-${line}`}>• {line}</li>
            ))}
          </ul>
        ) : null}

        {isAiReady && aiAnalysis!.coreDiscovery.tension.length > 0 && (
          <div className="mt-5 rounded-[16px] border border-line bg-surface p-4">
            <p className="text-sm font-semibold text-foreground">내재된 긴장</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {aiAnalysis!.coreDiscovery.tension}
            </p>
          </div>
        )}

        {!isAiReady && !aiLoading && narrativeFallback?.tensionTitle && narrativeFallback.tensionBody && (
          <div className="mt-5 rounded-[16px] border border-line bg-surface p-4">
            <p className="text-sm font-semibold text-foreground">{narrativeFallback.tensionTitle}</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{narrativeFallback.tensionBody}</p>
          </div>
        )}

        {isAiReady && aiAnalysis!.coreDiscovery.philosopher.length > 0 && (
          <div className="mt-4 rounded-[16px] border border-line bg-primary-soft/40 p-4">
            <p className="text-sm font-semibold text-primary-strong">가까운 철학자(힌트)</p>
            <p className="mt-2 text-sm leading-6 text-foreground">{aiAnalysis!.coreDiscovery.philosopher}</p>
          </div>
        )}

        {!isAiReady && !aiLoading && narrativeFallback?.philosopherTitle && narrativeFallback.philosopherBody && (
          <div className="mt-4 rounded-[16px] border border-line bg-primary-soft/40 p-4">
            <p className="text-sm font-semibold text-primary-strong">{narrativeFallback.philosopherTitle}</p>
            <p className="mt-2 text-sm leading-6 text-foreground">{narrativeFallback.philosopherBody}</p>
          </div>
        )}

        {isAiReady && aiAnalysis!.coreDiscovery.reflectionQuestion.length > 0 && (
          <div className="mt-4 rounded-[16px] border border-line bg-surface p-4">
            <p className="text-sm font-semibold text-foreground">질문</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {aiAnalysis!.coreDiscovery.reflectionQuestion}
            </p>
          </div>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <Badge tone="green">AI 해석</Badge>
          <CardTitle className="mt-3">선택의 패턴을 이렇게 읽을 수 있어요</CardTitle>

          <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
            {aiLoading
              ? "AI가 해석을 구성하고 있어요..."
              : isAiReady
                ? "아래 내용은 점수만이 아니라 선택 기록의 맥락을 함께 반영한 해석입니다."
                : "AI가 준비되지 않아 기본 해석으로 표시합니다."}
          </CardDescription>

          {!aiLoading && insightLines.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm leading-6 text-foreground">
              {insightLines.slice(0, 4).map((detail, index) => (
                <li key={`${detail}-${index}`}>• {detail}</li>
              ))}
            </ul>
          )}

          {!aiLoading && (
            <div className="mt-5 rounded-[16px] border border-line bg-primary-soft/40 p-4">
              <p className="text-sm font-semibold text-primary-strong">의사결정 스타일</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{decisionStyle}</p>
              <p className="mt-4 text-sm font-semibold text-primary-strong">추천</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{recommendation}</p>
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>다음 액션</CardTitle>
          <CardDescription>다른 유형 테스트를 진행해서 상황별 판단 차이를 비교해 보세요.</CardDescription>
          <div className="mt-5 grid gap-2">
            <Button onClick={onReset}>같은 테스트 다시하기</Button>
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
      </div>

      <Card>
        <Badge tone="green">결과 요약</Badge>
        <CardTitle className="mt-3">{getAxisLabel(result.topAxis)} 경향이 상대적으로 높아요</CardTitle>
        <p className="mt-2 text-sm font-semibold text-foreground">
          {dominanceLabel}
          {top ? ` • ${getAxisLabel(top.axis)} ${top.percent}%` : ""}
          {second ? ` · ${getAxisLabel(second.axis)} ${second.percent}%` : ""}
        </p>

        <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
          {aiLoading
            ? "AI가 결과 요약을 정리하고 있어요..."
            : aiSummary ?? getProfileDescription(result.topAxis)}
        </CardDescription>

        {isAiReady ? (
          <div className="mt-5 grid gap-3">
            {displayPercentages.map((item) => (
              <div key={item.axis} className="rounded-[16px] border border-line bg-surface p-4">
                <div className="flex items-center justify-between text-sm font-semibold text-foreground">
                  <span>{getAxisLabel(item.axis)}</span>
                  <span className="tabular-nums">{item.percent}%</span>
                </div>
                {item.interpretation ? (
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.interpretation}</p>
                ) : (
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {getAxisLabel(item.axis)} 관점이 {item.percent}% 수준으로 반영되었습니다.
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <AxisScoreBars items={displayPercentages} loading={aiLoading} />
        )}
      </Card>

      {!isAiReady && !aiLoading && (
        <Card>
          <Badge tone="blue">선택 근거</Badge>
          <CardTitle className="mt-3">문항별 선택과 점수 기여도</CardTitle>
          <CardDescription className="mt-2">
            AI 분석이 준비되지 않은 경우를 위해, 최소한의 기준으로 선택 근거를 함께 제공합니다.
          </CardDescription>

          <div className="mt-4 flex flex-wrap gap-2">
            {(Object.keys(axisTone) as MoralAxis[]).map((axis) => (
              <Badge key={axis} tone={axisTone[axis]}>
                {getAxisLabel(axis)} {result.axisScore[axis]}점
              </Badge>
            ))}
          </div>

          <AnswerBreakdown answers={result.selectedAnswers} />
        </Card>
      )}
    </section>
  );
}
