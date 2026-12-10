import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { AIAnalysis } from "@/lib/ai/summarize";
import {
  type MoralAxis,
  getAxisLabel,
  getProfileDescription,
  type Experiment,
} from "@/lib/experiments";
import {
  countDominantAxisSelections,
  MIXED_GAP_PERCENT,
  type ExperimentResult,
  type SelectedAnswer,
} from "@/lib/scoring";
import { buildNarrativeProfile } from "../_lib/narrative";

/* ─────────────────────────────────────────────
   Types
   ───────────────────────────────────────────── */

type ResultsSectionProps = {
  experiment: Experiment;
  result: ExperimentResult;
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

/* ─────────────────────────────────────────────
   Helpers
   ───────────────────────────────────────────── */

function formatDominanceLabel(topPercent: number, gap: number) {
  if (topPercent >= 60 && gap >= 18) return "뚜렷한 성향";
  if (gap < MIXED_GAP_PERCENT) return "균형형";
  return "혼합형";
}

function getSortedByPercent<T extends { axis: MoralAxis; percent: number; score: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.percent - a.percent || b.score - a.score);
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

/* ─────────────────────────────────────────────
   Shared sub‑components
   ───────────────────────────────────────────── */

function AxisScoreBars({ items }: { items: DisplayAxis[] }) {
  return (
    <div className="mt-3 space-y-3">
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
            {item.interpretation ? <span>{item.interpretation}</span> : <span />}
          </div>
        </div>
      ))}
    </div>
  );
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

/* ─────────────────────────────────────────────
   Collapsible section wrapper
   ───────────────────────────────────────────── */

function CollapsibleSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[20px] border border-line bg-surface shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-primary-soft/20"
      >
        <span className="text-sm font-semibold text-foreground">{title}</span>
        <span className={`text-sm text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>
      {open && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────── */

export function ResultsSection({
  experiment,
  result,
  aiAnalysis,
  aiLoading,
  aiError,
  onReset,
}: ResultsSectionProps) {
  const isAiReady = Boolean(aiAnalysis && !aiLoading && !aiError);
  const narrativeFallback = buildNarrativeProfile(experiment.id, result.selectedAnswers);

  /* ── computed data ─────────────────────── */
  // 비율은 항상 코드가 계산한 값(scoring.ts)을 쓴다. AI는 축별 해석 문장만 제공한다.
  const displayPercentages: DisplayAxis[] = result.percentages.map((item) => {
    const aiAxis = aiAnalysis?.axisInsights.find((insight) => insight.axis === item.axis);
    return {
      ...item,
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

  /* ── hero block ────────────────────────── */
  // 유형명은 채점 결과로 고정한다(AI 응답 여부와 무관하게 같은 선택이면 같은 유형).
  const profileName = result.personalityType.label;

  const heroHeadline = isAiReady
    ? aiAnalysis!.coreDiscovery.headline
    : result.isMixed
      ? "균형형"
      : dominanceLabel;

  const heroSummary = isAiReady
    ? aiAnalysis!.coreDiscovery.summary
    : aiLoading
      ? ""
      : narrativeFallback?.summary ?? result.personalityType.description;

  const keyFindings = isAiReady
    ? aiAnalysis!.coreDiscovery.keyFindings
    : !aiLoading
      ? narrativeFallback?.keyFindings ?? []
      : [];

  const heroBadgeTone: "blue" | "green" | "amber" = dominanceLabel === "뚜렷한 성향" ? "blue" : dominanceLabel === "균형형" ? "green" : "amber";

  /* ── axes (Layer 2) ────────────────────── */
  const sortedAxes = sorted.filter((a) => a.score > 0);
  const top3 = sortedAxes.slice(0, 3);
  const restAxes = sortedAxes.slice(3);
  const [showAllAxes, setShowAllAxes] = useState(false);

  /* ── deep analysis (Layer 3) ───────────── */
  const [showDeep, setShowDeep] = useState(false);

  /* ── ui state───────────────────────────── */
  const heroProfileBadge = narrativeFallback?.badgeLabel ?? dominanceLabel;

  return (
    <section className="mt-6 space-y-5">
      {/*
        ═══════════════════════════════════════
        LAYER 1 — HERO (always visible)
        ═══════════════════════════════════════
      */}
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={heroBadgeTone}>{heroProfileBadge}</Badge>
          <Badge tone="amber" className="hidden sm:inline-flex">
            {getAxisLabel(result.topAxis)}
          </Badge>
        </div>

        <CardTitle className="mt-3">{profileName}</CardTitle>

        {heroHeadline && (
          <p className="mt-1 text-sm font-semibold text-primary-strong">{heroHeadline}</p>
        )}

        <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
          {heroSummary}
        </CardDescription>

        {/* AI loading indicator — subtle, in‑line */}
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

        {/* AI error — compact */}
        {aiError && (
          <p className="mt-2 text-sm text-danger">AI 분석 오류: {aiError}</p>
        )}

        {/* Key findings */}
        {keyFindings.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm leading-6 text-foreground">
            {keyFindings.slice(0, 4).map((line, index) => (
              <li key={`${index}-${line}`}>• {line}</li>
            ))}
          </ul>
        )}

        {/* Tension + philosopher — only in AI‑ready or fallback narrative, shown inline */}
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

      {/*
        ═══════════════════════════════════════
        LAYER 2 — AXES DETAIL (collapsible)
        ═══════════════════════════════════════
      */}
      <CollapsibleSection
        title="축 점수 자세히 보기"
        open={showAllAxes || sortedAxes.length <= 3} /* auto‑open if 3 or fewer */
        onToggle={() => setShowAllAxes((p) => !p)}
      >
        {/* Top 3 */}
        <p className="text-sm font-semibold text-foreground">
          상위 기준
        </p>
        <AxisScoreBars items={top3} />

        {/* Remaining axes — hidden behind a second toggle */}
        {restAxes.length > 0 && !showAllAxes && (
          <button
            type="button"
            onClick={() => setShowAllAxes(true)}
            className="mt-3 text-sm font-medium text-primary-strong hover:underline"
          >
            + 다른 축 {restAxes.length}개 더 보기
          </button>
        )}

        {showAllAxes && restAxes.length > 0 && (
          <>
            <hr className="my-4 border-line" />
            <p className="text-sm font-semibold text-muted-foreground">다른 기준</p>
            <AxisScoreBars items={restAxes} />
          </>
        )}
      </CollapsibleSection>

      {/*
        ═══════════════════════════════════════
        LAYER 3 — DEEP ANALYSIS (collapsible)
        ═══════════════════════════════════════
      */}
      <CollapsibleSection
        title="AI 분석 보기"
        open={showDeep}
        onToggle={() => setShowDeep((p) => !p)}
      >
        {aiLoading && (
          <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
            <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
            <span
              className="h-2 w-2 animate-bounce rounded-full bg-primary"
              style={{ animationDelay: "0.15s" }}
            />
            <span
              className="h-2 w-2 animate-bounce rounded-full bg-primary"
              style={{ animationDelay: "0.3s" }}
            />
            AI가 분석 결과를 준비하고 있어요...
          </div>
        )}

        {!aiLoading && (
          <>
            {/* Insight lines */}
            {insightLines.length > 0 && (
              <>
                <p className="text-sm font-semibold text-foreground">선택 해석</p>
                <ul className="mt-2 space-y-1 text-sm leading-6 text-foreground">
                  {insightLines.slice(0, 4).map((detail, index) => (
                    <li key={`${detail}-${index}`}>• {detail}</li>
                  ))}
                </ul>
              </>
            )}

            {/* Decision style + recommendation */}
            <div className="mt-5 rounded-[16px] border border-line bg-primary-soft/40 p-4">
              <p className="text-sm font-semibold text-primary-strong">의사결정 스타일</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{decisionStyle}</p>
              <p className="mt-4 text-sm font-semibold text-primary-strong">추천</p>
              <p className="mt-2 text-sm leading-6 text-foreground">{recommendation}</p>
            </div>

            {/* Fallback: answer breakdown when AI is not ready */}
            {!isAiReady && (
              <div className="mt-5">
                <hr className="mb-4 border-line" />
                <p className="text-sm font-semibold text-foreground">문항별 선택과 점수 기여도</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  AI 분석이 준비되지 않았을 때 기본으로 제공되는 선택 근거입니다.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(Object.keys(axisTone) as MoralAxis[]).map((axis) => (
                    <Badge key={axis} tone={axisTone[axis]}>
                      {getAxisLabel(axis)} {result.axisScore[axis]}점
                    </Badge>
                  ))}
                </div>
                <AnswerBreakdown answers={result.selectedAnswers} />
              </div>
            )}
          </>
        )}
      </CollapsibleSection>

      {/*
        ═══════════════════════════════════════
        ACTIONS (always visible)
        ═══════════════════════════════════════
      */}
      <Card>
        <CardTitle>다음 액션</CardTitle>
        <CardDescription>다른 유형 테스트를 진행해서 상황별 판단 차이를 비교해 보세요.</CardDescription>
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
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
    </section>
  );
}
