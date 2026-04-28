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

# OpenRouter API key (server-only recommended)
OPENROUTER_API_KEY=...

# (Legacy) still supported, but not recommended
# NEXT_PUBLIC_OPENROUTER_API_KEY=...
```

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
```

## API

- `POST /api/summarize` — 트롤리 실험 결과 AI 요약 + DB 저장
- `POST /api/trolley-sub/summarize` — trolleyTest_sub 기반 AI 분석
- `GET /api/results?limit=5` — 커뮤니티 결과 요약

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
