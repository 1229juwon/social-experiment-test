/* ─────────────────────────────────────────────
   NVIDIA API — OpenAI‑compatible endpoint
   Docs : https://build.nvidia.com/nvidia/nemotron-3-super-120b-a12b
   ───────────────────────────────────────────── */

const NVIDIA_API_BASE = "https://integrate.api.nvidia.com/v1";
export const NVIDIA_MODEL = "nvidia/nemotron-3-super-120b-a12b";

function getNvidiaApiKey() {
  return process.env.NVIDIA_API_KEY ?? process.env.NEXT_PUBLIC_NVIDIA_API_KEY;
}

export async function sendChatCompletion(
  messages: { role: string; content: string }[],
  options?: { temperature?: number; max_tokens?: number },
) {
  const apiKey = getNvidiaApiKey();

  if (!apiKey) {
    throw new Error("NVIDIA API key not configured");
  }

  const response = await fetch(`${NVIDIA_API_BASE}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: NVIDIA_MODEL,
      messages,
      temperature: options?.temperature ?? 0.4,
      max_tokens: options?.max_tokens ?? 16384,
      top_p: 0.95,
      extra_body: {
        chat_template_kwargs: { enable_thinking: true },
        reasoning_budget: 16384,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`NVIDIA API error (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<{
    choices: { message: { content: string } }[];
  }>;
}
