'use client';

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import type { TestResult } from "@/lib/ai/summarize";
import { getExperimentById } from "@/lib/experiments";
import { ExperimentHeader } from "./_components/ExperimentHeader";
import { QuestionSection } from "./_components/QuestionSection";
import { ResultsSection } from "./_components/ResultsSection";
import { useAiSummary } from "./_hooks/useAiSummary";
import { computeExperimentResult, type AnswerMap } from "@/lib/scoring";

export default function ExperimentPage() {
  const params = useParams<{ id: string }>();
  const experiment = getExperimentById(params.id);

  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const result = useMemo(() => {
    if (!experiment) return null;
    return computeExperimentResult(experiment, answers);
  }, [answers, experiment]);

  const totalQuestions = result?.totalQuestions ?? experiment?.questions.length ?? 0;
  const isFinished = Boolean(
    result && totalQuestions > 0 && result.answeredCount === totalQuestions,
  );
  const question = experiment?.questions[currentIndex];

  const aiResult: TestResult | null = useMemo(() => {
    if (!experiment || !result) return null;
    return {
      experimentId: experiment.id,
      topAxis: result.topAxis,
      percentages: result.percentages,
      title: experiment.title,
      description: experiment.description,
      selections: result.selectedAnswers.map((answer) => ({
        questionId: answer.questionId,
        questionTitle: answer.questionTitle,
        scenario: answer.scenario,
        choiceId: answer.choiceId,
        choiceTitle: answer.choiceTitle,
        choiceDetail: answer.choiceDetail,
        signals: answer.signals,
      })),
    };
  }, [experiment, result]);

  const resultSignature = useMemo(() => {
    if (!result) return null;
    const selectionSignature = result.selectedAnswers
      .map((answer) => `${answer.questionId}-${answer.choiceId}`)
      .join(",");
    return `${result.topAxis}:${result.percentages
      .map((item) => `${item.axis}-${item.percent}`)
      .join(",")}:${selectionSignature}`;
  }, [result]);

  const summaryRequestKey = useMemo(() => {
    if (!experiment || !resultSignature) return null;
    return `${experiment.id}:${resultSignature}`;
  }, [experiment, resultSignature]);

  const {
    analysis: aiAnalysis,
    loading: aiLoading,
    error: aiError,
  } = useAiSummary({
    enabled: Boolean(experiment && isFinished),
    requestKey: summaryRequestKey,
    result: aiResult,
  });

  const selectChoice = (questionId: string, choiceId: string) => {
    if (!experiment) return;

    const total = experiment.questions.length;
    setAnswers((prev) => ({ ...prev, [questionId]: choiceId }));
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, total - 1)));
  };

  const movePrevious = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const moveNext = () => {
    if (!experiment) return;

    const total = experiment.questions.length;
    setCurrentIndex((prev) => Math.min(prev + 1, Math.max(0, total - 1)));
  };

  const resetTest = () => {
    setAnswers({});
    setCurrentIndex(0);
  };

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

  const displayIndex = isFinished ? currentIndex + 1 : currentIndex;
  const progress = totalQuestions === 0 ? 0 : Math.round((displayIndex / totalQuestions) * 100);

  return (
    <main className="toss-shell">
      <ExperimentHeader
        title={experiment.title}
        subtitle={experiment.subtitle}
        description={experiment.description}
        questionCount={experiment.questions.length}
        progress={progress}
      />

      {!isFinished && question && result && (
        <QuestionSection
          question={question}
          currentIndex={currentIndex}
          total={result.totalQuestions}
          selectedChoiceId={answers[question.id]}
          onSelectChoice={selectChoice}
          onPrevious={movePrevious}
          onNext={moveNext}
        />
      )}

      {isFinished && result && (
        <ResultsSection
          experiment={experiment}
          result={result}
          aiAnalysis={aiAnalysis}
          aiLoading={aiLoading}
          aiError={aiError}
          onReset={resetTest}
        />
      )}
    </main>
  );
}
