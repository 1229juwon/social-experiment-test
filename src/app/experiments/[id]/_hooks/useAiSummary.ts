import { useEffect, useRef, useState } from "react";
import type { AIAnalysis, TestResult } from "@/lib/ai/summarize";

type UseAiSummaryOptions = {
  enabled: boolean;
  requestKey: string | null;
  result: TestResult | null;
};

export function useAiSummary({ enabled, requestKey, result }: UseAiSummaryOptions) {
  const [summary, setSummary] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastRequestKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !result || !requestKey) {
      setSummary(null);
      setAnalysis(null);
      setError(null);
      setLoading(false);
      lastRequestKeyRef.current = null;
      return;
    }

    if (lastRequestKeyRef.current === requestKey) {
      return;
    }

    lastRequestKeyRef.current = requestKey;

    let cancelled = false;

    const run = async () => {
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

        const data = (await response.json()) as { analysis?: AIAnalysis };
        const nextAnalysis = (data.analysis ?? null) as AIAnalysis | null;
        const summaryText = typeof nextAnalysis?.summary === "string" ? nextAnalysis.summary.trim() : "";

        if (!cancelled) {
          setAnalysis(nextAnalysis);
          setSummary(summaryText.length > 0 ? summaryText : null);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "AI 요약 생성에 실패했습니다.");
          setSummary(null);
          setAnalysis(null);
          lastRequestKeyRef.current = null;
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [enabled, requestKey, result]);

  return { summary, analysis, loading, error };
}
