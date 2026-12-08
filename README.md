# TrolleyTests (Social Experiment Test)

AI를 활용한 트롤리 딜레마 실험 플랫폼입니다.

## Requirements

- Node.js 20+

## Setup

1. Install dependencies

```bash
npm install
```

2. Create `.env.local`

```bash
# PostgreSQL (Neon) connection string
DATABASE_URL=postgres://...

# Self-hosted AI model (OpenAI-compatible, server-only)
AI_API_KEY=...
# Optional overrides (defaults shown)
# AI_API_URL=http://ai.sqnt.co.kr:8088/api/chat/completions
# AI_MODEL=Qwen3.6-35B-A3B
# AI_TIMEOUT_MS=30000        # 요청 1회당 타임아웃
# AI_JSON_MODE=true          # false면 response_format(json_object)을 보내지 않음
```

> AI 서버는 `user` 역할 메시지가 없으면 400(`No user query found in messages.`)을 반환합니다.
> `src/lib/ai/chatClient.ts`의 `sendChatCompletion` / `completeJson`은 이를 사전에 검사합니다.

3. Run dev server

```bash
npm run dev
```

## Getting Started

Open http://localhost:3000 with your browser.

You can start editing the page by modifying `src/app/page.tsx`.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
npm run eval:turtle          # 거북이스프 판정 평가 (실제 AI 서버 호출)
```

## Evaluation

거북이스프 판정 정확도는 `evals/turtle-quiz/cases.json` 평가셋으로 측정합니다.

```bash
npm run eval:turtle -- --runs 3 --label my-change   # 케이스당 3회 반복(일관성 측정)
npm run eval:turtle -- --quiz elevator-secret-002 --only questions
```

- `questions`: '질문' 버튼 흐름. `expect`는 허용 라벨 목록입니다.
- `solves`: '정답 제출' 버튼 흐름. `expectSolved`로 채점합니다.
- `spoilerTerms`: 사용자 입력에 없는데 AI 메시지에 나오면 스포일러 유출로 집계합니다.
- 리포트는 `evals/reports/`에 저장됩니다(git 제외). 요약의 `sources`로 AI / 대체 판정 비율을 확인할 수 있습니다.

## API

- `POST /api/summarize` — 트롤리 실험 결과 AI 요약 + DB 저장
- `GET /api/results?limit=5` — 커뮤니티 결과 요약

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
