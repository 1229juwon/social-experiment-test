import { OpenRouter } from "@openrouter/sdk";

const OPENROUTER_HTTP_REFERER = "https://social-experiment-test.vercel.app";
const OPENROUTER_APP_TITLE = "TrolleyTests";
export const OPENROUTER_MODEL = "openrouter/free";

function getOpenRouterApiKey() {
  return process.env.OPENROUTER_API_KEY ?? process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
}

export function createOpenRouterClient() {
  const apiKey = getOpenRouterApiKey();

  if (!apiKey) {
    throw new Error("OpenRouter API key not configured");
  }

  return new OpenRouter({
    httpReferer: OPENROUTER_HTTP_REFERER,
    appTitle: OPENROUTER_APP_TITLE,
    appCategories: 'productivity,research',
    apiKey,
  });
}
