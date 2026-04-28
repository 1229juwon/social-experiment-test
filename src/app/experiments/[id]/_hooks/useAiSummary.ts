import { postJson } from "@/lib/http";
import { useRequestKeyedAsync } from "@/lib/hooks/useRequestKeyedAsync";
import type { AIAnalysis, TestResult } from "@/lib/ai/summarize";

type UseAiSummaryOptions = {
  enabled: boolean;
  requestKey: string | null;
  result: TestResult | null;
};

export function useAiSummary({ enabled, requestKey, result }: UseAiSummaryOptions) {
  const effectiveKey = enabled && requestKey && result ? requestKey : null;

  const { data, loading, error } = useRequestKeyedAsync<{
    summary: string | null;
    analysis: AIAnalysis | null;
  }>({
    enabled,
    requestKey: effectiveKey,
    initialData: {
      summary: null,
      analysis: null,
    },
    run: async () => {
      if (!result) {
        return { summary: null, analysis: null };
      }

      const response = await postJson<{ analysis?: AIAnalysis }>("/api/summarize", { result });
      const nextAnalysis = (response.analysis ?? null) as AIAnalysis | null;
      const summaryText = typeof nextAnalysis?.summary === "string" ? nextAnalysis.summary.trim() : "";

      return {
        analysis: nextAnalysis,
        summary: summaryText.length > 0 ? summaryText : null,
      };
    },
    fallbackErrorMessage: "AI 요약 생성에 실패했습니다.",
  });

  return { ...data, loading, error };
}
