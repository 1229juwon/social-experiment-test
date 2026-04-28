import { useEffect, useRef, useState } from "react";
import type { TrolleySubAnswerMap } from "@/lib/trolleyTestSub";

type UseAiSummaryOptions = {
  enabled: boolean;
  requestKey: string | null;
  answers: TrolleySubAnswerMap;
};

export function useAiSummary({ enabled, requestKey, answers }: UseAiSummaryOptions) {
  const [analysisText, setAnalysisText] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastRequestKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !requestKey) {
      setAnalysisText(null);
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
        const response = await fetch("/api/trolley-sub/summarize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers }),
        });

        if (!response.ok) {
          throw new Error(`API error: ${response.statusText}`);
        }

        const data = (await response.json()) as { analysisText?: unknown };
        const nextText = typeof data.analysisText === "string" ? data.analysisText.trim() : "";

        if (!cancelled) {
          setAnalysisText(nextText.length > 0 ? nextText : null);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : "AI 분석 생성에 실패했습니다.");
          setAnalysisText(null);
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
  }, [answers, enabled, requestKey]);

  return { analysisText, loading, error };
}
