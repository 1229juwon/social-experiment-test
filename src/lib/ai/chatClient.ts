/* ─────────────────────────────────────────────
   Self-hosted AI model — OpenAI-compatible chat completions
   Server-only: env vars must NOT use the NEXT_PUBLIC_ prefix.
   ───────────────────────────────────────────── */

const DEFAULT_AI_API_URL = "http://ai.sqnt.co.kr:8088/api/chat/completions";
const DEFAULT_AI_MODEL = "Qwen3.6-35B-A3B";
const MAX_OUTPUT_TOKENS = 16000;

function getConfig() {
  return {
    url: process.env.AI_API_URL || DEFAULT_AI_API_URL,
    model: process.env.AI_MODEL || DEFAULT_AI_MODEL,
    apiKey: process.env.AI_API_KEY,
  };
}

/** Qwen 계열은 content 안에 <think>…</think> 추론 블록을 넣을 수 있어 제거한다. */
function stripThinking(content: string): string {
  return content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

export async function sendChatCompletion(
  messages: { role: string; content: string }[],
  options?: { temperature?: number; max_tokens?: number },
) {
  const { url, model, apiKey } = getConfig();

  if (!apiKey) {
    throw new Error("AI_API_KEY not configured");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      stream: false,
      temperature: options?.temperature ?? 0.4,
      max_tokens: Math.min(options?.max_tokens ?? MAX_OUTPUT_TOKENS, MAX_OUTPUT_TOKENS),
      top_p: 0.95,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI API error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as {
    choices: { message: { content: string } }[];
  };

  for (const choice of data.choices ?? []) {
    if (typeof choice.message?.content === "string") {
      choice.message.content = stripThinking(choice.message.content);
    }
  }

  return data;
}
