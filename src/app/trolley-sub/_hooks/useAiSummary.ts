import { postJson } from "@/lib/http";
import { useRequestKeyedAsync } from "@/lib/hooks/useRequestKeyedAsync";
import type { TrolleySubAnswerMap } from "@/lib/trolleyTestSub";

type UseAiSummaryOptions = {
  enabled: boolean;
  requestKey: string | null;
  answers: TrolleySubAnswerMap;
};

export function useAiSummary({ enabled, requestKey, answers }: UseAiSummaryOptions) {
  const effectiveKey = enabled && requestKey ? requestKey : null;

  const { data, loading, error } = useRequestKeyedAsync<{ analysisText: string | null }>({
    enabled,
    requestKey: effectiveKey,
    initialData: {
      analysisText: null,
    },
    run: async () => {
      const response = await postJson<{ analysisText?: unknown }>("/api/trolley-sub/summarize", { answers });
      const nextText = typeof response.analysisText === "string" ? response.analysisText.trim() : "";

      return {
        analysisText: nextText.length > 0 ? nextText : null,
      };
    },
    fallbackErrorMessage: "AI 분석 생성에 실패했습니다.",
  });

  return { ...data, loading, error };
}
