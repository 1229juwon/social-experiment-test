import { OpenRouter } from "@openrouter/sdk";
import {
  buildTrolleySubPrompt,
  computeTrolleySubResult,
  type TrolleySubAnswerMap,
} from "@/lib/trolleyTestSub";

export type TrolleySubAIResponse = {
  analysisText: string;
};

function extractTextContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (content == null) return "";
  return JSON.stringify(content);
}

export async function generateTrolleySubSummary(
  answers: TrolleySubAnswerMap,
): Promise<TrolleySubAIResponse> {
  const apiKey = process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OpenRouter API key not configured");
  }

  const openRouter = new OpenRouter({
    httpReferer: "https://social-experiment-test.vercel.app",
    appTitle: "TrolleyTests",
    apiKey,
  });

  const result = computeTrolleySubResult(answers);
  const { systemPrompt, userPrompt } = buildTrolleySubPrompt(result);

  const response = await openRouter.chat.send({
    chatRequest: {
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      model: "openrouter/free",
      temperature: 0.4,
    },
  });

  const content = response.choices?.[0]?.message?.content;
  const text = extractTextContent(content).trim();

  return {
    analysisText: text.length > 0 ? text : "(AI 응답이 비어 있어요)",
  };
}
