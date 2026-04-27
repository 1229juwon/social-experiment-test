'use client';

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { AIAnalysis } from "@/lib/ai/summarize";
import {
    type MoralAxis,
    getAxisLabel,
    getExperimentById,
    getProfileDescription,
} from "@/lib/trolleyTests";

type AnswerMap = Record<string, string>;

export default function ExperimentPage() {
    const params = useParams<{ id: string }>();
    const experiment = getExperimentById(params.id);

    const [answers, setAnswers] = useState<AnswerMap>({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [aiSummary, setAiSummary] = useState<string | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
    const [aiLoading, setAiLoading] = useState(false);
    const [aiError, setAiError] = useState<string | null>(null);
    const lastSummaryRequestKeyRef = useRef<string | null>(null);

    const total = experiment?.questions.length ?? 0;
    const isFinished = total > 0 && Object.keys(answers).length === total;
    const question = experiment?.questions[currentIndex];

    const result = useMemo(() => {
        const axisScore: Record<MoralAxis, number> = {
            utilitarian: 0,
            deontological: 0,
            duty: 0,
        };

        if (experiment) {
            for (const q of experiment.questions) {
                const selectedId = answers[q.id];
                const selected = q.choices.find((choice) => choice.id === selectedId);
                if (!selected) continue;
                axisScore.utilitarian += selected.scores.utilitarian;
                axisScore.deontological += selected.scores.deontological;
                axisScore.duty += selected.scores.duty;
            }
        }

        const sorted = Object.entries(axisScore).sort((a, b) => b[1] - a[1]);
        const topAxis = sorted[0][0] as MoralAxis;
        const totalScore = Object.values(axisScore).reduce((sum, value) => sum + value, 0);

        return {
            topAxis,
            percentages: Object.entries(axisScore).map(([axis, score]) => ({
                axis: axis as MoralAxis,
                score,
                percent: totalScore === 0 ? 0 : Math.round((score / totalScore) * 100),
            })),
        };
    }, [answers, experiment]);

    const answeredCount = Object.keys(answers).length;
    const progress = Math.round((answeredCount / total) * 100);
    const resultSignature = `${result.topAxis}:${result.percentages
        .map((item) => `${item.axis}-${item.percent}`)
        .join(",")}`;
    const summaryRequestKey = experiment ? `${experiment.id}:${resultSignature}` : null;
    const displayPercentages = result.percentages.map((item) => {
        const aiAxis = aiAnalysis?.axisInsights.find((insight) => insight.axis === item.axis);
        return {
            ...item,
            percent: aiAxis?.percent ?? item.percent,
            interpretation: aiAxis?.interpretation ?? null,
        };
    });

    useEffect(() => {
        if (!experiment || !isFinished) {
            setAiSummary(null);
            setAiAnalysis(null);
            setAiError(null);
            setAiLoading(false);
            lastSummaryRequestKeyRef.current = null;
            return;
        }

        if (lastSummaryRequestKeyRef.current === summaryRequestKey) {
            return;
        }

        lastSummaryRequestKeyRef.current = summaryRequestKey;

        let isCancelled = false;

        const fetchSummary = async () => {
            setAiLoading(true);
            setAiError(null);

            try {
                const response = await fetch("/api/summarize", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        result: {
                            topAxis: result.topAxis,
                            percentages: result.percentages,
                            title: experiment.title,
                            description: experiment.description,
                        },
                    }),
                });

                if (!response.ok) {
                    throw new Error(`API error: ${response.statusText}`);
                }

                const data = await response.json();
                if (!isCancelled) {
                    const analysis = (data.analysis ?? null) as AIAnalysis | null;
                    const summaryText = typeof analysis?.summary === "string" ? analysis.summary.trim() : "";
                    setAiSummary(summaryText.length > 0 ? summaryText : null);
                    setAiAnalysis(analysis);
                }
            } catch (error) {
                if (!isCancelled) {
                    setAiError(error instanceof Error ? error.message : "AI 요약 생성에 실패했습니다.");
                    setAiSummary(null);
                    setAiAnalysis(null);
                    lastSummaryRequestKeyRef.current = null;
                }
            } finally {
                if (!isCancelled) {
                    setAiLoading(false);
                }
            }
        };

        void fetchSummary();

        return () => {
            isCancelled = true;
        };
    }, [experiment, isFinished, result.percentages, result.topAxis, resultSignature, summaryRequestKey]);

    if (!experiment) {
        return (
            <main className="toss-shell">
                <Card>
                    <CardTitle>실험을 찾지 못했어요</CardTitle>
                    <CardDescription>
                        요청한 실험 ID가 유효하지 않습니다. 실험 목록에서 다시 시작해 주세요.
                    </CardDescription>
                    <Link href="/experiments" className="mt-4 inline-block">
                        <Button>실험 목록으로</Button>
                    </Link>
                </Card>
            </main>
        );
    }

    const selectChoice = (questionId: string, choiceId: string) => {
        setAnswers((prev) => ({ ...prev, [questionId]: choiceId }));
        setCurrentIndex((prev) => Math.min(prev + 1, total - 1));
    };

    const movePrevious = () => {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
    };

    const moveNext = () => {
        setCurrentIndex((prev) => Math.min(prev + 1, total - 1));
    };

    const resetTest = () => {
        setAnswers({});
        setCurrentIndex(0);
    };

    return (
        <main className="toss-shell">
            <section className="rounded-[24px] border border-line bg-surface p-6 shadow-card sm:p-8">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge tone="blue">{experiment.title}</Badge>
                    <Badge tone="gray">3-question set</Badge>
                </div>
                <h1 className="title-xl text-foreground">{experiment.subtitle}</h1>
                <p className="body-md mt-2 max-w-3xl">{experiment.description}</p>

                <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between text-sm font-medium text-muted-foreground">
                        <span>진행률</span>
                        <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#e9edf3]">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </section>

            {!isFinished && question && (
                <section className="mt-6">
                    <Card>
                        <p className="text-sm font-semibold text-primary-strong">
                            Question {currentIndex + 1} / {total}
                        </p>
                        <CardTitle className="mt-1">{question.title}</CardTitle>
                        <CardDescription className="mt-3 text-[0.96rem] leading-7 text-foreground">
                            {question.scenario}
                        </CardDescription>

                        <div className="mt-6 grid gap-3">
                            {question.choices.map((choice) => {
                                const isSelected = answers[question.id] === choice.id;

                                return (
                                    <button
                                        key={choice.id}
                                        type="button"
                                        onClick={() => selectChoice(question.id, choice.id)}
                                        className={`rounded-[16px] border p-4 text-left transition-all ${
                                            isSelected
                                                ? "border-primary bg-primary-soft"
                                                : "border-line bg-surface hover:border-[#b8c5d6]"
                                        }`}
                                    >
                                        <p className="text-[1rem] font-semibold text-foreground">{choice.title}</p>
                                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{choice.detail}</p>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            <Button
                                variant="ghost"
                                onClick={movePrevious}
                                disabled={currentIndex === 0}
                            >
                                이전 문항
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={moveNext}
                                disabled={currentIndex === total - 1}
                            >
                                다음 문항
                            </Button>
                        </div>
                    </Card>
                </section>
            )}

            {isFinished && (
                <section className="mt-6 space-y-4">
                    <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
                        <Card>
                            <Badge tone="green">결과 요약</Badge>
                            <CardTitle className="mt-3">{getAxisLabel(result.topAxis)} 성향이 가장 높아요</CardTitle>
                            <CardDescription className="mt-2 text-[0.96rem] leading-7 text-foreground">
                                {aiLoading ? "AI가 결과를 분석하고 있어요..." : aiSummary ?? getProfileDescription(result.topAxis)}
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

                            {aiError && (
                                <p className="mt-2 text-sm text-danger">
                                    AI 분석 오류: {aiError}
                                </p>
                            )}

                            <div className="mt-6 space-y-3">
                                {displayPercentages.map((item) => (
                                    <div key={item.axis}>
                                        <div className="mb-1 flex items-center justify-between text-sm font-medium">
                                            <span>{getAxisLabel(item.axis)}</span>
                                            <span>{item.percent}%</span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#e9edf3]">
                                            <div
                                                className="h-full rounded-full bg-primary"
                                                style={{ width: `${item.percent}%` }}
                                            />
                                        </div>
                                        {item.interpretation && !aiLoading && (
                                            <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                                {item.interpretation}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {aiAnalysis && !aiLoading && (
                                <div className="mt-6 rounded-[16px] border border-line bg-primary-soft/40 p-4">
                                    <p className="text-sm font-semibold text-primary-strong">AI 상세 해석</p>
                                    {aiAnalysis.detailed.length > 0 && (
                                        <ul className="mt-2 space-y-1 text-sm leading-6 text-foreground">
                                            {aiAnalysis.detailed.map((detail, index) => (
                                                <li key={`${detail}-${index}`}>• {detail}</li>
                                            ))}
                                        </ul>
                                    )}
                                    <p className="mt-3 text-sm leading-6 text-foreground">
                                        <span className="font-semibold">의사결정 스타일:</span> {aiAnalysis.decisionStyle}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-foreground">
                                        <span className="font-semibold">추천:</span> {aiAnalysis.recommendation}
                                    </p>
                                </div>
                            )}
                        </Card>

                        <Card>
                            <CardTitle>다음 액션</CardTitle>
                            <CardDescription>
                                다른 유형 테스트를 진행해서 상황별 판단 차이를 비교해 보세요.
                            </CardDescription>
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
                    </div>
                </section>
            )}
        </main>
    );
}
