export class HttpError extends Error {
  readonly status: number;
  readonly statusText: string;
  readonly url: string;
  readonly body: unknown;

  constructor(
    message: string,
    options: { status: number; statusText: string; url: string; body: unknown },
  ) {
    super(message);
    this.name = "HttpError";
    this.status = options.status;
    this.statusText = options.statusText;
    this.url = options.url;
    this.body = options.body;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

async function readBody(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      return (await response.json()) as unknown;
    } catch {
      // fall through to text
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
}

function mergeHeaders(...headersList: Array<HeadersInit | undefined>): Headers {
  const merged = new Headers();

  for (const headers of headersList) {
    if (!headers) continue;

    const next = new Headers(headers);
    next.forEach((value, key) => {
      merged.set(key, value);
    });
  }

  return merged;
}

function buildErrorMessage(response: Response, body: unknown): string {
  if (isRecord(body)) {
    const errorValue = body.error;
    if (typeof errorValue === "string" && errorValue.trim().length > 0) {
      return errorValue.trim();
    }
  }

  if (typeof body === "string" && body.trim().length > 0) {
    return body.trim();
  }

  return `HTTP ${response.status} ${response.statusText}`.trim();
}

export async function fetchJson<T>(
  input: RequestInfo | URL,
  init: RequestInit = {},
): Promise<T> {
  const response = await fetch(input, init);

  if (!response.ok) {
    const body = await readBody(response);
    const message = buildErrorMessage(response, body);

    throw new HttpError(message, {
      status: response.status,
      statusText: response.statusText,
      url: typeof input === "string" ? input : input.toString(),
      body,
    });
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export async function postJson<TResponse, TBody = unknown>(
  url: string,
  body: TBody,
  init: Omit<RequestInit, "method" | "body"> = {},
): Promise<TResponse> {
  return fetchJson<TResponse>(url, {
    ...init,
    method: "POST",
    headers: mergeHeaders(init.headers, { "Content-Type": "application/json" }),
    body: JSON.stringify(body),
  });
}
