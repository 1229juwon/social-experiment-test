import { useEffect, useLayoutEffect, useRef, useState } from "react";

type UseRequestKeyedAsyncOptions<TData> = {
  enabled: boolean;
  requestKey: string | null;
  initialData: TData;
  run: () => Promise<TData>;
  fallbackErrorMessage?: string;
};

export function useRequestKeyedAsync<TData>({
  enabled,
  requestKey,
  initialData,
  run,
  fallbackErrorMessage = "요청에 실패했습니다.",
}: UseRequestKeyedAsyncOptions<TData>) {
  const [data, setData] = useState<TData>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastRequestKeyRef = useRef<string | null>(null);
  const runRef = useRef(run);
  const initialDataRef = useRef(initialData);
  const fallbackErrorMessageRef = useRef(fallbackErrorMessage);

  // 렌더링 중에는 ref를 쓰지 않는다. 레이아웃 이펙트는 아래 요청 이펙트보다 먼저 실행되므로 항상 최신 값을 본다.
  useLayoutEffect(() => {
    runRef.current = run;
    initialDataRef.current = initialData;
    fallbackErrorMessageRef.current = fallbackErrorMessage;
  });

  useEffect(() => {
    if (!enabled || !requestKey) {
      setData(initialDataRef.current);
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

    const runAsync = async () => {
      setLoading(true);
      setError(null);

      try {
        const nextData = await runRef.current();

        if (!cancelled) {
          setData(nextData);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(
            caught instanceof Error
              ? caught.message
              : fallbackErrorMessageRef.current,
          );
          setData(initialDataRef.current);
          lastRequestKeyRef.current = null;
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void runAsync();

    return () => {
      cancelled = true;
    };
  }, [enabled, requestKey]);

  return { data, loading, error };
}
