"use client";

import { useState } from "react";
import { Button } from "./ui/Button";
import { Card, CardDescription, CardTitle } from "./ui/Card";
import type { TestResult } from "@/lib/ai/summarize";

type AISummaryProps = {
  result: TestResult;
};

export function AISummary({ result }: AISummaryProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data = (await response.json()) as { analysis?: { summary?: unknown } };
      const nextSummary = typeof data.analysis?.summary === "string" ? data.analysis.summary.trim() : "";
      setSummary(nextSummary.length > 0 ? nextSummary : null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-primary-soft bg-primary-soft/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <CardTitle className="flex items-center gap-2">
            <span>🤖</span> AI 분석 요약
          </CardTitle>
          <CardDescription className="mt-2">
            OpenRouter AI가 당신의 테스트 결과를 분석해 핵심 특성을 정리해줍니다.
          </CardDescription>
        </div>
      </div>

      {summary && (
        <div className="mt-4 rounded-lg bg-white p-4 dark:bg-gray-800">
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed text-foreground">
            {summary.split("\n").map((line, idx) => (
              <p key={idx} className="mb-2 last:mb-0">
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </div>
      )}

      {!summary && !loading && (
        <Button
          onClick={handleGenerateSummary}
          size="md"
          className="mt-4 w-full"
        >
          AI 분석 시작
        </Button>
      )}

      {loading && (
        <div className="mt-4 flex items-center justify-center gap-2 py-2">
          <div className="h-2 w-2 animate-bounce rounded-full bg-primary" />
          <div
            className="h-2 w-2 animate-bounce rounded-full bg-primary"
            style={{ animationDelay: "0.2s" }}
          />
          <div
            className="h-2 w-2 animate-bounce rounded-full bg-primary"
            style={{ animationDelay: "0.4s" }}
          />
          <span className="ml-2 text-sm text-muted-foreground">분석 중...</span>
        </div>
      )}
    </Card>
  );
}
