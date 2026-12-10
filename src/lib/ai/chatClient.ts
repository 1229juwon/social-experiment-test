/* ─────────────────────────────────────────────
   자체 로컬 vLLM 서버 — OpenAI 호환 chat completions
   Server-only: env vars must NOT use the NEXT_PUBLIC_ prefix.
   엔드포인트 URL은 코드에 두지 않고 설정 파일(.env)에서만 읽는다.

   env:
     AI_API_KEY      (필수)
     AI_API_URL      (필수) vLLM 엔드포인트, 예: http://localhost:8000/v1/chat/completions
     AI_MODEL        기본 Qwen3.6-35B-A3B
     AI_TIMEOUT_MS   요청당 타임아웃. 기본 30000
     AI_JSON_MODE    "false"면 response_format(json_object)을 보내지 않음
     AI_MAX_CONCURRENCY  이 프로세스에서 동시에 보내는 요청 수 상한. 기본 1
                         (vLLM 동시 요청 처리는 서버 설정으로 수정됨)
   ───────────────────────────────────────────── */

const DEFAULT_AI_MODEL = "Qwen3.6-35B-A3B";
const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_MAX_TOKENS = 1_024;
const MAX_OUTPUT_TOKENS = 8_192;
const DEFAULT_MAX_CONCURRENCY = 1;

export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type AiErrorKind =
  | "config" // 키 누락, 잘못된 메시지 구성 등 — 재시도해도 소용없음
  | "http" // 4xx/5xx
  | "timeout"
  | "network"
  | "empty" // 응답 본문/내용이 비어 있음
  | "degenerate" // 같은 문자가 반복되는 등 깨진 출력
  | "parse" // JSON 파싱 실패
  | "schema"; // JSON은 맞지만 기대한 구조가 아님

export class AiError extends Error {
  readonly kind: AiErrorKind;
  readonly status?: number;
  readonly retryable: boolean;
  /** 디버깅용 원문(잘라서 보관) */
  readonly detail?: string;

  constructor(kind: AiErrorKind, message: string, options: { status?: number; detail?: string } = {}) {
    super(message);
    this.name = "AiError";
    this.kind = kind;
    this.status = options.status;
    this.detail = options.detail?.slice(0, 2_000);
    this.retryable =
      kind === "timeout" ||
      kind === "network" ||
      kind === "empty" ||
      kind === "degenerate" ||
      kind === "parse" ||
      kind === "schema" ||
      (kind === "http" && (options.status === 429 || (options.status ?? 0) >= 500));
  }
}

export type ChatOptions = {
  temperature?: number;
  maxTokens?: number;
  /** 요청 1회당 타임아웃(ms) */
  timeoutMs?: number;
  /** 재시도 가능한 오류일 때 추가로 시도할 횟수. 기본 1 */
  retries?: number;
  /** OpenAI 호환 response_format: json_object 요청 */
  jsonMode?: boolean;
};

export type ChatResult = {
  content: string;
  model: string;
  attempts: number;
  latencyMs: number;
  usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
};

let warnedInsecureUrl = false;

/** API 키가 평문으로 전송되는 설정이면 운영 환경에서 한 번 경고한다. */
function warnIfInsecure(url: string | undefined) {
  if (!url || warnedInsecureUrl || process.env.NODE_ENV !== "production") return;
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol === "http:" && hostname !== "localhost" && hostname !== "127.0.0.1") {
      warnedInsecureUrl = true;
      console.warn(`[ai] AI_API_URL uses plain HTTP (${hostname}); the API key is sent unencrypted. Use HTTPS when the server supports it.`);
    }
  } catch {
    // URL 파싱 실패는 요청 단계에서 network 오류로 드러난다
  }
}

function getConfig() {
  const url = process.env.AI_API_URL?.trim() || undefined;
  warnIfInsecure(url);
  return {
    url,
    model: process.env.AI_MODEL || DEFAULT_AI_MODEL,
    apiKey: process.env.AI_API_KEY,
    timeoutMs: Number.parseInt(process.env.AI_TIMEOUT_MS ?? "", 10) || DEFAULT_TIMEOUT_MS,
    jsonModeEnabled: process.env.AI_JSON_MODE !== "false",
  };
}

/**
 * Qwen 계열 추론 블록 제거.
 * - 완전한 <think>…</think> 블록
 * - 여는 태그 없이 "…</think>" 로 시작하는 경우(채팅 템플릿이 여는 태그를 프롬프트 쪽에 넣는 경우)
 */
export function stripThinking(content: string): string {
  let text = content.replace(/<think>[\s\S]*?<\/think>/gi, "");
  const danglingClose = text.search(/<\/think>/i);
  if (danglingClose >= 0) {
    text = text.slice(danglingClose + "</think>".length);
  }
  // 닫히지 않은 <think> (max_tokens로 잘린 경우) — 이후 내용은 전부 추론이므로 버린다
  const unclosedOpen = text.search(/<think>/i);
  if (unclosedOpen >= 0) {
    text = text.slice(0, unclosedOpen);
  }
  return text.trim();
}

/** 응답 텍스트에서 JSON 객체 부분만 추출 */
export function extractJsonPayload(content: string): string {
  const fencedMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }

  const objectStart = content.indexOf("{");
  const objectEnd = content.lastIndexOf("}");
  if (objectStart >= 0 && objectEnd > objectStart) {
    return content.slice(objectStart, objectEnd + 1);
  }

  return content.trim();
}

// ── 동시 요청 제한 ─────────────────────────────

let activeRequests = 0;
const waitQueue: Array<() => void> = [];

function getMaxConcurrency() {
  return Math.max(1, Number.parseInt(process.env.AI_MAX_CONCURRENCY ?? "", 10) || DEFAULT_MAX_CONCURRENCY);
}

async function withConcurrencyLimit<T>(run: () => Promise<T>): Promise<T> {
  if (activeRequests >= getMaxConcurrency()) {
    await new Promise<void>((resolve) => waitQueue.push(resolve));
  }
  activeRequests++;
  try {
    return await run();
  } finally {
    activeRequests--;
    waitQueue.shift()?.();
  }
}

/** 같은 문자(공백 제외)가 20번 이상 연속되면 깨진 출력으로 본다 */
function isDegenerate(content: string): boolean {
  return /(\S)\1{19,}/u.test(content);
}

function assertMessages(messages: ChatMessage[]) {
  if (messages.length === 0) {
    throw new AiError("config", "messages must not be empty");
  }
  // 현재 서버는 user 메시지가 없으면 400 "No user query found in messages." 를 반환한다.
  if (!messages.some((message) => message.role === "user" && message.content.trim().length > 0)) {
    throw new AiError("config", "messages must include a non-empty user message");
  }
}

async function requestOnce(messages: ChatMessage[], options: ChatOptions): Promise<Omit<ChatResult, "attempts" | "latencyMs">> {
  const config = getConfig();
  if (!config.apiKey) {
    throw new AiError("config", "AI_API_KEY not configured");
  }
  const url = config.url;
  if (!url) {
    throw new AiError("config", "AI_API_URL not configured");
  }

  const timeoutMs = options.timeoutMs ?? config.timeoutMs;
  const body: Record<string, unknown> = {
    model: config.model,
    messages,
    stream: false,
    temperature: options.temperature ?? 0.2,
    max_tokens: Math.min(options.maxTokens ?? DEFAULT_MAX_TOKENS, MAX_OUTPUT_TOKENS),
  };
  if (options.jsonMode && config.jsonModeEnabled) {
    body.response_format = { type: "json_object" };
  }

  let response: { ok: boolean; status: number; text: string };
  try {
    response = await withConcurrencyLimit(() => fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    }).then(async (res) => {
      // 본문까지 읽는 동안 슬롯을 점유해야 서버 부하가 실제로 제한된다
      const text = await res.text().catch(() => "");
      return { ok: res.ok, status: res.status, text } as const;
    }));
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new AiError("timeout", `AI request timed out after ${timeoutMs}ms`);
    }
    throw new AiError("network", `AI request failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  const rawText = response.text;
  if (!response.ok) {
    throw new AiError("http", `AI API error (${response.status})`, { status: response.status, detail: rawText });
  }

  let data: {
    model?: string;
    choices?: { message?: { content?: unknown } }[];
    usage?: ChatResult["usage"];
  };
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new AiError("parse", "AI API returned a non-JSON body", { detail: rawText });
  }

  const rawContent = data.choices?.[0]?.message?.content;
  const content = typeof rawContent === "string" ? stripThinking(rawContent) : "";
  if (!content) {
    throw new AiError("empty", "AI API returned empty content", { detail: rawText });
  }
  if (isDegenerate(content)) {
    throw new AiError("degenerate", "AI API returned degenerate (repeated) output", { detail: content });
  }

  return { content, model: data.model ?? config.model, usage: data.usage };
}

async function withRetries<T>(retries: number, run: (attempt: number) => Promise<T>): Promise<{ value: T; attempts: number }> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return { value: await run(attempt), attempts: attempt };
    } catch (error) {
      lastError = error;
      const retryable = error instanceof AiError ? error.retryable : false;
      if (!retryable || attempt > retries) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
  throw lastError;
}

/** 텍스트 응답 */
export async function sendChatCompletion(messages: ChatMessage[], options: ChatOptions = {}): Promise<ChatResult> {
  assertMessages(messages);
  const started = Date.now();
  const { value, attempts } = await withRetries(options.retries ?? 1, () => requestOnce(messages, options));
  return { ...value, attempts, latencyMs: Date.now() - started };
}

/**
 * JSON 응답 + 검증.
 * validate는 기대 구조면 값을 반환하고, 아니면 null을 반환하거나 throw 한다.
 * 파싱/검증 실패도 재시도 대상이다.
 */
export async function completeJson<T>(
  messages: ChatMessage[],
  validate: (value: unknown) => T | null,
  options: ChatOptions = {},
): Promise<ChatResult & { data: T }> {
  assertMessages(messages);
  const started = Date.now();

  const { value, attempts } = await withRetries(options.retries ?? 1, async () => {
    const result = await requestOnce(messages, { jsonMode: true, ...options });

    let parsed: unknown;
    try {
      parsed = JSON.parse(extractJsonPayload(result.content));
    } catch {
      throw new AiError("parse", "AI response is not valid JSON", { detail: result.content });
    }

    let data: T | null;
    try {
      data = validate(parsed);
    } catch (error) {
      throw new AiError("schema", `AI response failed validation: ${error instanceof Error ? error.message : String(error)}`, {
        detail: result.content,
      });
    }
    if (data === null) {
      throw new AiError("schema", "AI response failed validation", { detail: result.content });
    }

    return { ...result, data };
  });

  return { ...value, attempts, latencyMs: Date.now() - started };
}

/** 로그용 한 줄 요약 */
export function describeAiError(error: unknown): string {
  if (error instanceof AiError) {
    const status = error.status ? ` ${error.status}` : "";
    const detail = error.detail ? ` — ${error.detail.replace(/\s+/g, " ").slice(0, 300)}` : "";
    return `[${error.kind}${status}] ${error.message}${detail}`;
  }
  return error instanceof Error ? error.message : String(error);
}
