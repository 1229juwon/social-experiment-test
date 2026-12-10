import { afterEach, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { AiError, completeJson, extractJsonPayload, sendChatCompletion, stripThinking, type ChatMessage } from "@/lib/ai/chatClient";

const messages: ChatMessage[] = [
  { role: "system", content: "지시" },
  { role: "user", content: "입력" },
];

function chatResponse(content: string, status = 200) {
  return new Response(JSON.stringify({ model: "test-model", choices: [{ message: { content } }] }), { status });
}

describe("stripThinking", () => {
  it("완전한 <think> 블록을 제거한다", () => {
    assert.equal(stripThinking("<think>추론</think>\n답"), "답");
  });

  it("여는 태그 없이 닫는 태그만 있으면 그 앞을 모두 버린다", () => {
    assert.equal(stripThinking("추론 내용</think>답"), "답");
  });

  it("닫히지 않은 <think>(출력이 잘린 경우) 뒤는 모두 버린다", () => {
    assert.equal(stripThinking("답<think>잘린 추론"), "답");
  });
});

describe("extractJsonPayload", () => {
  it("코드 블록 안의 JSON을 꺼낸다", () => {
    assert.equal(extractJsonPayload('설명\n```json\n{"a":1}\n```'), '{"a":1}');
  });

  it("앞뒤 문장이 붙은 JSON 객체를 꺼낸다", () => {
    assert.equal(extractJsonPayload('결과는 {"a":{"b":2}} 입니다'), '{"a":{"b":2}}');
  });
});

describe("sendChatCompletion / completeJson", () => {
  const originalFetch = globalThis.fetch;
  const originalEnv = { ...process.env };
  let calls: Array<{ url: string; body: Record<string, unknown> }>;

  function mockFetch(...responses: Array<Response | Error>) {
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(url), body: JSON.parse(String(init?.body)) });
      const next = responses.shift();
      if (!next) throw new Error("unexpected extra request");
      if (next instanceof Error) throw next;
      return next;
    }) as typeof fetch;
  }

  beforeEach(() => {
    calls = [];
    process.env.AI_API_KEY = "test-key";
    process.env.AI_API_URL = "http://localhost:9999/v1/chat/completions";
    delete process.env.AI_JSON_MODE;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    process.env = { ...originalEnv };
  });

  it("AI_API_URL이 없으면 요청을 보내지 않고 설정 오류를 낸다", async () => {
    delete process.env.AI_API_URL;
    mockFetch();
    await assert.rejects(sendChatCompletion(messages), (error: unknown) => error instanceof AiError && error.kind === "config");
    assert.equal(calls.length, 0);
  });

  it("user 메시지가 없으면 요청 전에 거절한다", async () => {
    mockFetch();
    await assert.rejects(sendChatCompletion([{ role: "system", content: "지시" }]), (error: unknown) => error instanceof AiError && error.kind === "config");
    assert.equal(calls.length, 0);
  });

  it("같은 문자가 반복되는 깨진 출력은 재시도한다", async () => {
    mockFetch(chatResponse("!".repeat(40)), chatResponse("정상 응답"));
    const result = await sendChatCompletion(messages);
    assert.equal(result.content, "정상 응답");
    assert.equal(result.attempts, 2);
  });

  it("4xx 오류는 재시도하지 않는다", async () => {
    mockFetch(new Response("bad request", { status: 400 }));
    await assert.rejects(sendChatCompletion(messages), (error: unknown) => error instanceof AiError && error.kind === "http" && error.status === 400);
    assert.equal(calls.length, 1);
  });

  it("5xx 오류는 재시도한다", async () => {
    mockFetch(new Response("down", { status: 503 }), chatResponse("복구"));
    const result = await sendChatCompletion(messages);
    assert.equal(result.content, "복구");
    assert.equal(calls.length, 2);
  });

  it("completeJson: 스키마 검증에 실패하면 재시도하고, json_object 형식을 요청한다", async () => {
    mockFetch(chatResponse('{"label":"MAYBE"}'), chatResponse('<think>음</think>{"label":"YES"}'));
    const validate = (value: unknown) => {
      const label = (value as { label?: unknown })?.label;
      return label === "YES" || label === "NO" ? { label } : null;
    };
    const result = await completeJson(messages, validate);
    assert.deepEqual(result.data, { label: "YES" });
    assert.equal(result.attempts, 2);
    assert.deepEqual(calls[0].body.response_format, { type: "json_object" });
    assert.equal(calls[0].url, "http://localhost:9999/v1/chat/completions");
  });

  it("AI_JSON_MODE=false면 response_format을 보내지 않는다", async () => {
    process.env.AI_JSON_MODE = "false";
    mockFetch(chatResponse('{"ok":true}'));
    await completeJson(messages, (value) => value);
    assert.equal(calls[0].body.response_format, undefined);
  });
});
