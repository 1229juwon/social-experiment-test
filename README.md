# TrolleyTests (Social Experiment Test)

AI를 활용한 트롤리 딜레마 실험 플랫폼입니다.

## Requirements

- Node.js 20+

## Setup

1. Install dependencies

```bash
npm install
```

2. Create `.env`

`.env.local` is a committed template only. Copy it to `.env` and set your actual values there (in PowerShell: `Copy-Item .env.local .env`). If `.env` already exists, update it instead of overwriting it. Do not put real credentials in `.env.local`; `.env` is excluded from git.

```bash
# PostgreSQL (Neon) connection string
DATABASE_URL=postgres://...

# 자체 로컬 vLLM 서버 (OpenAI 호환, server-only)
AI_API_KEY=...
AI_API_URL=http://localhost:8000/v1/chat/completions   # 필수: 로컬 vLLM 엔드포인트
# Optional overrides (defaults shown)
# AI_MODEL=Qwen3.6-35B-A3B
# AI_TIMEOUT_MS=30000        # 요청 1회당 타임아웃
# AI_JSON_MODE=true          # false면 response_format(json_object)을 보내지 않음
# AI_MAX_CONCURRENCY=1       # 서버 인스턴스당 동시 AI 요청 수 상한
```

> AI 엔드포인트 URL은 코드에 하드코딩하지 않으며 설정 파일(`.env`)의 `AI_API_URL`로만 지정합니다. 설정되지 않으면 AI 요청이 `config` 오류로 실패합니다.
>
> AI 서버는 `user` 역할 메시지가 없으면 400(`No user query found in messages.`)을 반환합니다.
> `src/lib/ai/chatClient.ts`의 `sendChatCompletion` / `completeJson`은 이를 사전에 검사합니다.
>
> vLLM 설정 변경으로 동시 요청 시 발생하던 반복 문자 출력을 수정했습니다. 2026-12-10에 `AI_MAX_CONCURRENCY=4`로 거북이스프 질문 평가 28건을 실행해 깨진 출력과 요청 오류가 없는 것을 확인했습니다. 의미 판정은 28건 중 27건이 기대 라벨과 일치했습니다.
> 클라이언트는 동시 요청 수를 `AI_MAX_CONCURRENCY`로 제한하며, 반복 문자를 포함한 깨진 출력은 감지해 재시도합니다.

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
npm run eval:trolley         # 트롤리 채점 검증 (--ai 추가 시 AI 해석 검증)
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
- 리포트는 `evals/reports/`에 저장됩니다(git 제외). 요약의 `sources`로 AI / fallback(AI 실패) 비율을 확인할 수 있습니다.
- 실패 케이스에는 AI의 판정 근거(`R:`)와 AI 호출 경고(`W:`)가 함께 출력됩니다.

## 거북이스프 판정 방식

- 질문 판정과 정답 판정 모두 AI가 수행합니다(`src/lib/turtle-quiz-judge.ts`). 키워드 매칭은 사용하지 않습니다.
- 사용자에게 보이는 답변 문구는 라벨(YES/NO/…)로부터 코드가 만듭니다. AI가 쓴 문장은 노출하지 않으므로 진상이 새지 않습니다.
- 핵심을 정확히 짚은 질문(예: "의사가 어머니인가요?")도 참이면 YES로 답합니다(일반적인 바다거북스프 규칙).
- AI 호출이 실패하면 추측 판정을 하지 않고, 턴을 소모하지 않은 채 다시 질문하도록 안내합니다.
- 퀴즈의 `facts`에 플레이어가 자주 묻는 오답 방향을 닫아 주는 사실(예: "엘리베이터는 정상 작동한다")을 넣으면 판정이 안정됩니다.

## 트롤리 채점과 AI 해석

- 채점은 `src/lib/scoring.ts`가 담당합니다. 문항당 기여도를 1로 정규화하고, 비율은 합이 정확히 100이 되도록 반올림합니다.
- 1위 동점은 (1) 그 축이 가장 강하게 반영된 문항 수 → (2) 원점수 → (3) 축 정의 순서로 가립니다. 1·2위 차이가 10%p 미만이면 혼합형(`pragmatic-hybrid`)입니다.
- 성향 유형(`personalityTypes`)은 1위 축으로 결정되며, 유형명과 비율은 AI가 바꾸지 않습니다. AI는 해석 문장만 작성합니다.
- `/api/summarize`는 클라이언트가 보낸 점수를 쓰지 않고, `experimentId`와 선택만으로 서버에서 다시 채점합니다.
- 실험마다 `analysisLens`(AI가 살펴볼 관점)를 둡니다. 새 실험을 추가할 때 함께 작성하세요.

## API

- `POST /api/summarize` — 트롤리 실험 결과 AI 요약 + DB 저장. `experimentId`와 선택만 신뢰하고 서버에서 재채점
- `GET /api/results?limit=5` — 커뮤니티 결과 요약
- `POST /api/turtle-quiz` — 거북이스프 진행. `action`: `ask` / `solve` / `hint` / `reveal`
  - 진상·사실·힌트 원문은 클라이언트 번들에 넣지 않습니다. 힌트는 `hint`, 해설은 `reveal`(포기) 또는 정답을 맞힌 `solve` 응답으로만 전달됩니다.
  - 응답에서 `reason`, `relatedFactIds`, `matchedFactIds`(사실 id가 정답을 드러냄)를 제외합니다.
- API 500 응답은 일반 문구만 반환하고, 상세 오류는 서버 로그에 남깁니다.

## 보안 메모

- AI 서버는 자체 로컬 vLLM입니다. `AI_API_URL`이 localhost가 아닌 `http://` 주소이면 API 키가 평문으로 전송되므로, 운영 환경(`NODE_ENV=production`)에서는 서버 시작 후 첫 AI 호출 때 경고 로그를 남깁니다. 원격에서 접근한다면 `https://` 엔드포인트를 사용하세요.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
