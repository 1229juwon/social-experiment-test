/* ─────────────────────────────────────────────
   AI를 호출하는 API의 요청 수 제한 (IP별 고정 윈도)

   - 서버 프로세스 메모리에 저장한다. 인스턴스가 여러 개이거나 서버리스 환경이면
     인스턴스마다 따로 센다. 그런 환경에서는 Redis 같은 공유 저장소로 바꿔야 한다.
   - env RATE_LIMIT_PER_MINUTE: API별 IP당 분당 허용 요청 수. 기본 20, 0이면 제한 없음
   ───────────────────────────────────────────── */

const DEFAULT_LIMIT_PER_MINUTE = 20;
const WINDOW_MS = 60_000;
/** 오래된 항목 정리를 이 크기마다 한 번 수행해 메모리가 무한히 늘지 않게 한다 */
const SWEEP_THRESHOLD = 10_000;

type Bucket = { count: number; resetAt: number };

export type RateLimitResult =
  | { allowed: true; remaining: number }
  | { allowed: false; retryAfterSeconds: number };

export class FixedWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number = WINDOW_MS,
    private readonly now: () => number = Date.now,
  ) {}

  check(key: string): RateLimitResult {
    if (this.limit <= 0) {
      return { allowed: true, remaining: Number.POSITIVE_INFINITY };
    }

    const now = this.now();
    if (this.buckets.size >= SWEEP_THRESHOLD) {
      this.sweep(now);
    }

    const bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return { allowed: true, remaining: this.limit - 1 };
    }

    if (bucket.count >= this.limit) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
    }

    bucket.count += 1;
    return { allowed: true, remaining: this.limit - bucket.count };
  }

  private sweep(now: number) {
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt <= now) {
        this.buckets.delete(key);
      }
    }
  }
}

/** 프록시가 붙인 헤더에서 클라이언트 IP를 얻는다. 알 수 없으면 하나의 공용 키로 센다. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function getLimitPerMinute(): number {
  const parsed = Number.parseInt(process.env.RATE_LIMIT_PER_MINUTE ?? "", 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_LIMIT_PER_MINUTE;
}

const limiters = new Map<string, FixedWindowRateLimiter>();

/**
 * API 이름별로 IP당 요청 수를 센다. 초과하면 429 응답을, 허용되면 null을 반환한다.
 */
export function rateLimitResponse(scope: string, request: Request): Response | null {
  let limiter = limiters.get(scope);
  if (!limiter) {
    limiter = new FixedWindowRateLimiter(getLimitPerMinute());
    limiters.set(scope, limiter);
  }

  const result = limiter.check(getClientIp(request));
  if (result.allowed) return null;

  return Response.json(
    { error: `요청이 너무 많습니다. ${result.retryAfterSeconds}초 후 다시 시도해 주세요.` },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } },
  );
}
