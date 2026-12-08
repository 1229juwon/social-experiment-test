/* ─────────────────────────────────────────────
   거북이스프 판정 평가 러너
   사용법:
     npm run eval:turtle
     npm run eval:turtle -- --runs 3 --quiz elevator-secret-002 --label after-prompt
   옵션:
     --quiz <id>         특정 퀴즈만
     --only questions|solves
     --runs <n>          케이스당 반복 횟수(일관성 측정). 기본 1
     --concurrency <n>   동시 요청 수. 기본 4
     --label <text>      리포트 파일명에 붙일 라벨
     --verbose           통과한 케이스도 출력
   ───────────────────────────────────────────── */
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

for (const envFile of [".env.local", ".env"]) {
  if (fs.existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

type QuestionCase = {
  id: string;
  input: string;
  expect: string[];
  tags?: string[];
};

type SolveCase = {
  id: string;
  input: string;
  expectSolved: boolean;
};

type QuizCases = {
  spoilerTerms?: string[];
  questions: QuestionCase[];
  solves: SolveCase[];
};

type CaseFile = {
  version: number;
  quizzes: Record<string, QuizCases>;
};

type Source = "ai" | "heuristic" | "keyword" | "solve-route" | "precheck" | "error";

type RunOutcome = {
  label: string;
  message: string;
  source: Source;
  latencyMs: number;
  leaked: string[];
};

type CaseReport = {
  quizId: string;
  kind: "question" | "solve";
  id: string;
  input: string;
  expected: string[];
  tags: string[];
  runs: RunOutcome[];
  passRate: number;
  consistent: boolean;
};

const { values: args } = parseArgs({
  options: {
    quiz: { type: "string" },
    only: { type: "string" },
    runs: { type: "string", default: "1" },
    concurrency: { type: "string", default: "4" },
    label: { type: "string", default: "" },
    verbose: { type: "boolean", default: false },
  },
});

const RUNS = Math.max(1, Number.parseInt(args.runs ?? "1", 10) || 1);
const CONCURRENCY = Math.max(1, Number.parseInt(args.concurrency ?? "4", 10) || 4);

/** 판정기가 AI 실패 시 console.warn을 남기므로, 케이스 단위로 귀속시키기 위해 사용 */
const caseContext = new AsyncLocalStorage<{ fallback: boolean; warnings: string[] }>();
const originalWarn = console.warn;
console.warn = (...items: unknown[]) => {
  const store = caseContext.getStore();
  if (store) {
    const text = items.map(String).join(" ");
    store.warnings.push(text);
    if (/fall(ing)?\s*back/i.test(text)) {
      store.fallback = true;
    }
    return;
  }
  originalWarn(...items);
};

async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await fn(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

function findLeaks(message: string, input: string, spoilerTerms: string[]) {
  return spoilerTerms.filter((term) => message.includes(term) && !input.includes(term));
}

async function main() {
  // 동적 import: env 로딩 이후에 모듈이 평가되도록
  const { getTurtleQuizById } = await import("../src/lib/turtle-quizzes");
  const judgeModule = await import("../src/lib/turtle-quiz-judge");
  const { createQuizSession, TurtleQuizEngine } = await import("../src/lib/turtle-quiz");

  const casesPath = path.join(process.cwd(), "evals", "turtle-quiz", "cases.json");
  const caseFile = JSON.parse(fs.readFileSync(casesPath, "utf8")) as CaseFile;

  const engine = new TurtleQuizEngine(judgeModule.createTurtleQuizJudge());

  type Job = { quizId: string; kind: "question" | "solve"; item: QuestionCase | SolveCase; spoilerTerms: string[] };
  const jobs: Job[] = [];

  for (const [quizId, quizCases] of Object.entries(caseFile.quizzes)) {
    if (args.quiz && args.quiz !== quizId) continue;
    if (!getTurtleQuizById(quizId)) {
      throw new Error(`cases.json references unknown quiz: ${quizId}`);
    }
    const spoilerTerms = quizCases.spoilerTerms ?? [];
    if (args.only !== "solves") {
      for (const item of quizCases.questions) jobs.push({ quizId, kind: "question", item, spoilerTerms });
    }
    if (args.only !== "questions") {
      for (const item of quizCases.solves) jobs.push({ quizId, kind: "solve", item, spoilerTerms });
    }
  }

  async function runOnce(job: Job): Promise<RunOutcome> {
    const quiz = getTurtleQuizById(job.quizId)!;
    const session = createQuizSession(quiz.id);
    const input = job.item.input;
    const store = { fallback: false, warnings: [] as string[] };
    const started = Date.now();

    return caseContext.run(store, async () => {
      try {
        if (job.kind === "solve") {
          const result = await judgeModule.evaluateSolutionAttempt(quiz, session, input);
          const source = (result as { source?: Source }).source ?? "keyword";
          return {
            label: result.solved ? "SOLVED" : "NOT_SOLVED",
            message: result.message,
            source,
            latencyMs: Date.now() - started,
            leaked: [],
          };
        }

        // /api/turtle-quiz 의 action: "ask" 분기와 동일하게 처리
        if (judgeModule.shouldTreatAsSolveAttempt(input, quiz)) {
          const result = await judgeModule.evaluateSolutionAttempt(quiz, session, input);
          return {
            label: "SOLVE_ROUTE",
            message: result.message,
            source: "solve-route",
            latencyMs: Date.now() - started,
            leaked: [],
          };
        }

        const { result } = await engine.ask(quiz, session, input);
        const declared = (result as { source?: Source }).source;
        const precheckReasons = new Set(["empty question", "question too long", "multiple questions"]);
        const source: Source =
          declared ??
          (precheckReasons.has(result.reason ?? "") ? "precheck" : store.fallback ? "heuristic" : "ai");

        return {
          label: result.label,
          message: result.message,
          source,
          latencyMs: Date.now() - started,
          leaked: findLeaks(result.message, input, job.spoilerTerms),
        };
      } catch (error) {
        return {
          label: "ERROR",
          message: error instanceof Error ? error.message : String(error),
          source: "error",
          latencyMs: Date.now() - started,
          leaked: [],
        };
      }
    });
  }

  const expanded = jobs.flatMap((job) => Array.from({ length: RUNS }, () => job));
  console.log(`Running ${jobs.length} cases × ${RUNS} run(s), concurrency ${CONCURRENCY}…`);
  const started = Date.now();
  const outcomes = await mapWithConcurrency(expanded, CONCURRENCY, runOnce);

  const reports: CaseReport[] = jobs.map((job, jobIndex) => {
    const runs = outcomes.slice(jobIndex * RUNS, jobIndex * RUNS + RUNS);
    const expected =
      job.kind === "question"
        ? (job.item as QuestionCase).expect
        : [(job.item as SolveCase).expectSolved ? "SOLVED" : "NOT_SOLVED"];
    const passes = runs.filter((run) => expected.includes(run.label) && run.leaked.length === 0).length;
    return {
      quizId: job.quizId,
      kind: job.kind,
      id: job.item.id,
      input: job.item.input,
      expected,
      tags: job.kind === "question" ? ((job.item as QuestionCase).tags ?? []) : ["solve"],
      runs,
      passRate: passes / runs.length,
      consistent: runs.every((run) => run.label === runs[0].label),
    };
  });

  // ── 집계 ──
  const allRuns = reports.flatMap((report) => report.runs.map((run) => ({ report, run })));
  const pct = (n: number, d: number) => (d === 0 ? "-" : `${((n / d) * 100).toFixed(1)}%`);
  const passOf = (items: CaseReport[]) => items.reduce((sum, r) => sum + r.passRate, 0);

  const summary = {
    cases: reports.length,
    runsPerCase: RUNS,
    accuracy: pct(passOf(reports), reports.length),
    questionAccuracy: pct(
      passOf(reports.filter((r) => r.kind === "question")),
      reports.filter((r) => r.kind === "question").length,
    ),
    solveAccuracy: pct(passOf(reports.filter((r) => r.kind === "solve")), reports.filter((r) => r.kind === "solve").length),
    consistency: RUNS > 1 ? pct(reports.filter((r) => r.consistent).length, reports.length) : "-",
    sources: allRuns.reduce<Record<string, number>>((acc, { run }) => {
      acc[run.source] = (acc[run.source] ?? 0) + 1;
      return acc;
    }, {}),
    misroutedQuestions: allRuns.filter(({ report, run }) => report.kind === "question" && run.label === "SOLVE_ROUTE").length,
    spoilerLeaks: allRuns.filter(({ run }) => run.leaked.length > 0).length,
    errors: allRuns.filter(({ run }) => run.label === "ERROR").length,
    avgLatencyMs: Math.round(allRuns.reduce((sum, { run }) => sum + run.latencyMs, 0) / Math.max(1, allRuns.length)),
    wallTimeMs: Date.now() - started,
  };

  const byGroup = (keyOf: (r: CaseReport) => string[]) => {
    const groups = new Map<string, CaseReport[]>();
    for (const report of reports) {
      for (const key of keyOf(report)) {
        groups.set(key, [...(groups.get(key) ?? []), report]);
      }
    }
    return Object.fromEntries(
      [...groups.entries()].map(([key, items]) => [key, `${pct(passOf(items), items.length)} (${items.length})`]),
    );
  };

  const byQuiz = byGroup((r) => [`${r.quizId}/${r.kind}`]);
  const byTag = byGroup((r) => r.tags);

  // ── 출력 ──
  console.log("\n── 실패 케이스 ──");
  for (const report of reports) {
    if (report.passRate === 1 && !args.verbose) continue;
    const mark = report.passRate === 1 ? "PASS" : report.passRate === 0 ? "FAIL" : "FLAKY";
    const got = report.runs.map((run) => `${run.label}[${run.source}]${run.leaked.length ? `(LEAK:${run.leaked.join("/")})` : ""}`);
    console.log(`${mark.padEnd(5)} ${report.id.padEnd(7)} expect=${report.expected.join("|")} got=${got.join(", ")}`);
    console.log(`        Q: ${report.input}`);
    console.log(`        A: ${report.runs[0].message.replace(/\s+/g, " ").slice(0, 140)}`);
  }

  console.log("\n── 퀴즈별 ──");
  console.table(byQuiz);
  console.log("── 태그별 ──");
  console.table(byTag);
  console.log("── 요약 ──");
  console.log(JSON.stringify(summary, null, 2));

  const reportDir = path.join(process.cwd(), "evals", "reports");
  fs.mkdirSync(reportDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const suffix = args.label ? `-${args.label.replace(/[^\w-]/g, "_")}` : "";
  const reportPath = path.join(reportDir, `turtle-${stamp}${suffix}.json`);
  fs.writeFileSync(
    reportPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        model: process.env.AI_MODEL ?? "(default)",
        args,
        summary,
        byQuiz,
        byTag,
        reports,
      },
      null,
      2,
    ),
  );
  console.log(`\nReport saved: ${reportPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
