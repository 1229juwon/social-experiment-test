/* ─────────────────────────────────────────────
   트롤리 실험 평가
     npm run eval:trolley                 채점 검증만 (AI 호출 없음)
     npm run eval:trolley -- --ai         + AI 해석 검증 (실험당 응답 패턴 2개)
     npm run eval:trolley -- --ai --experiment medical-ethics --patterns first,last,alt

   채점 검증: 모든 응답 조합에서
     - percent 합이 100인지
     - 1위 축 / 성향 유형 / 혼합형 분포 (특정 축으로 쏠리는지, 1위가 될 수 없는 축이 있는지)
   AI 해석 검증:
     - AI 응답 성공 여부(fallback 비율)
     - 충실도: 별도 검수 호출로 "선택 기록과 모순되는 문장"을 찾아 모순 없는 비율을 잰다
     - 근거성: keyFindings·detailed 항목 중 실제 문항/선택을 언급한 비율
     - 다른 실험 전용 관점(레버, 장기 적출, 왈저)을 끌어온 경우
   ───────────────────────────────────────────── */
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

for (const envFile of [".env.local", ".env"]) {
  if (fs.existsSync(envFile)) {
    process.loadEnvFile(envFile);
  }
}

const { values: args } = parseArgs({
  options: {
    ai: { type: "boolean", default: false },
    experiment: { type: "string" },
    patterns: { type: "string", default: "first,last" },
    label: { type: "string", default: "" },
  },
});

/** 다른 실험에서만 쓰이는 개념. 해당 실험 본문에 없는데 AI가 언급하면 관점 누수로 본다 */
const FOREIGN_TERMS = ["레버", "장기 적출", "왈저", "육교"];

const PARTICLES = /(으로|에서|에게|까지|부터|처럼|보다|을|를|이|가|은|는|의|에|로|와|과|도|만)$/;

function tokens(text: string): string[] {
  return text
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((word) => word.replace(PARTICLES, ""))
    .filter((word) => word.length >= 2);
}

async function main() {
  const { experiments } = await import("../src/lib/experiments");
  const { computeExperimentResult, MORAL_AXES } = await import("../src/lib/scoring");

  const selected = experiments.filter((experiment) => !args.experiment || experiment.id === args.experiment);
  if (selected.length === 0) throw new Error(`unknown experiment: ${args.experiment}`);

  // ── 1. 채점 검증 ──
  console.log("── 채점 검증 (모든 응답 조합) ──");
  const scoringRows: Record<string, Record<string, string | number>> = {};
  const neverTop = new Set<string>(MORAL_AXES);
  let percentErrors = 0;

  for (const experiment of selected) {
    const combos: Record<string, string>[] = [{}];
    for (const question of experiment.questions) {
      const next: Record<string, string>[] = [];
      for (const combo of combos) {
        for (const choice of question.choices) next.push({ ...combo, [question.id]: choice.id });
      }
      combos.splice(0, combos.length, ...next);
    }

    const topCounts: Record<string, number> = {};
    const typeCounts: Record<string, number> = {};
    let mixed = 0;
    for (const answers of combos) {
      const result = computeExperimentResult(experiment, answers);
      const sum = result.percentages.reduce((total, item) => total + item.percent, 0);
      if (sum !== 100) percentErrors++;
      topCounts[result.topAxis] = (topCounts[result.topAxis] ?? 0) + 1;
      typeCounts[result.personalityType.id] = (typeCounts[result.personalityType.id] ?? 0) + 1;
      if (result.isMixed) mixed++;
      if (!result.isMixed) neverTop.delete(result.topAxis);
    }

    const fmt = (counts: Record<string, number>) =>
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([key, count]) => `${key}:${count}`)
        .join(" ");
    scoringRows[experiment.id] = {
      combos: combos.length,
      mixed: `${Math.round((mixed / combos.length) * 100)}%`,
      topAxis: fmt(topCounts),
      type: fmt(typeCounts),
    };
  }
  console.table(scoringRows);
  console.log(`percent 합 ≠ 100 인 조합: ${percentErrors}`);
  console.log(`(혼합형 제외) 1위가 한 번도 되지 못한 축: ${[...neverTop].join(", ") || "없음"}`);

  if (!args.ai) {
    console.log("\nAI 해석 검증은 --ai 옵션으로 실행합니다.");
    return;
  }

  // ── 2. AI 해석 검증 ──
  const { generateAISummary } = await import("../src/lib/ai/summarize");
  const { completeJson } = await import("../src/lib/ai/chatClient");

  /** 같은 모델로 분석문이 선택 기록과 모순되는지 검수한다(생성보다 검수가 쉬워 비교적 신뢰할 만함) */
  async function findContradictions(
    experiment: (typeof experiments)[number],
    answers: Record<string, string>,
    texts: string[],
  ): Promise<string[]> {
    const record = experiment.questions
      .map((question, index) => {
        const chosen = question.choices.find((choice) => choice.id === answers[question.id]);
        const others = question.choices.filter((choice) => choice.id !== answers[question.id]);
        return [
          `### 문항 ${index + 1}. ${question.title}`,
          `상황: ${question.scenario}`,
          `사용자가 고른 것: "${chosen?.title}" — ${chosen?.detail}`,
          ...others.map((choice) => `사용자가 고르지 않은 것: "${choice.title}" — ${choice.detail}`),
        ].join("\n");
      })
      .join("\n\n");
    const { data } = await completeJson(
      [
        {
          role: "system",
          content: `너는 검수자다. 사용자의 선택 기록(상황 포함)과 AI가 쓴 분석 문장들이 주어진다.
분석 문장 중 선택 기록과 사실관계가 "확실히" 모순되는 문장만 찾는다.
모순: 사용자가 고르지 않은 선택지를 고른 것처럼 쓰거나, 고른 선택과 반대되는 행동을 했다고 쓰는 경우.
모순이 아님: 해석·평가·표현의 차이, 상황 설명에 나오는 세부 내용(인물, 확률 등)을 인용한 것, 여러 문항을 묶어 요약한 것.
각 문장은 먼저 어느 문항에 대한 것인지 찾고, 그 문항의 "사용자가 고른 것"과 비교한다. 확신이 없으면 모순으로 보지 않는다.
모순이 없으면 빈 배열을 반환한다. 모순이 아닌 문장은 목록에 넣지 않는다.
JSON으로만 답한다: {"contradictions": [{"sentence": "문장 그대로", "question": "문항 번호", "userChose": "그 문항에서 사용자가 고른 것", "reason": "문장이 고른 것과 어떻게 반대되는지", "isContradiction": true}]}`,
        },
        {
          role: "user",
          content: `## 선택 기록\n${record}\n\n## 분석 문장\n${texts.map((text) => `- ${text}`).join("\n")}`,
        },
      ],
      (value) => {
        if (!value || typeof value !== "object") return null;
        const list = (value as Record<string, unknown>).contradictions;
        if (!Array.isArray(list)) return null;
        // 검수 모델이 "모순 없음"이라고 쓰고도 목록에 넣는 경우가 있어 isContradiction=true 인 항목만 센다
        return list
          .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
          .filter((item) => item.isContradiction === true && !/모순\s*(이\s*)?없/.test(String(item.reason ?? "")))
          .map((item) => `${String(item.sentence ?? "")} ⇒ ${String(item.reason ?? "")}`);
      },
      { temperature: 0, maxTokens: 1_200 },
    );
    return data;
  }

  const patterns = (args.patterns ?? "first,last").split(",").map((item) => item.trim());

  type AiRow = {
    experimentId: string;
    pattern: string;
    source: string;
    latencyMs: number;
    groundedRate: number;
    ungrounded: string[];
    foreignTerms: string[];
    contradictions: string[];
    headlineTooLong: boolean;
    profileName: string;
    summary: string;
    error?: string;
  };
  const rows: AiRow[] = [];

  console.log(`\n── AI 해석 검증 (${selected.length}개 실험 × 패턴 ${patterns.join("/")}) ──`);
  for (const experiment of selected) {
    for (const pattern of patterns) {
      const answers = Object.fromEntries(
        experiment.questions.map((question, index) => {
          const choices = question.choices;
          const choice =
            pattern === "last" ? choices[choices.length - 1] : pattern === "alt" ? choices[index % choices.length] : choices[0];
          return [question.id, choice.id];
        }),
      );
      const result = computeExperimentResult(experiment, answers);
      const started = Date.now();

      try {
        const { analysis, source } = await generateAISummary(experiment, result);
        const reference = new Set([
          ...experiment.questions.flatMap((question) => tokens(question.title)),
          ...result.selectedAnswers.flatMap((answer) => tokens(`${answer.choiceTitle} ${answer.choiceDetail}`)),
        ]);
        const items = [...analysis.coreDiscovery.keyFindings, ...analysis.detailed];
        const ungrounded = items.filter((item) => !tokens(item).some((token) => reference.has(token)));
        const experimentText = JSON.stringify(experiment);
        const allText = JSON.stringify(analysis);
        const foreignTerms = FOREIGN_TERMS.filter((term) => allText.includes(term) && !experimentText.includes(term));
        const core = analysis.coreDiscovery;
        const contradictions = await findContradictions(
          experiment,
          answers,
          [core.summary, ...core.keyFindings, core.consistencyNote, core.tension, ...analysis.detailed, analysis.decisionStyle].filter(Boolean),
        ).catch((error) => [`(검수 실패: ${error instanceof Error ? error.message : String(error)})`]);

        rows.push({
          experimentId: experiment.id,
          pattern,
          source,
          latencyMs: Date.now() - started,
          groundedRate: items.length === 0 ? 0 : (items.length - ungrounded.length) / items.length,
          ungrounded,
          foreignTerms,
          contradictions,
          headlineTooLong: analysis.coreDiscovery.headline.length > 18,
          profileName: analysis.coreDiscovery.profileName,
          summary: analysis.coreDiscovery.summary,
        });
      } catch (error) {
        rows.push({
          experimentId: experiment.id,
          pattern,
          source: "error",
          latencyMs: Date.now() - started,
          groundedRate: 0,
          ungrounded: [],
          foreignTerms: [],
          contradictions: [],
          headlineTooLong: false,
          profileName: "",
          summary: "",
          error: error instanceof Error ? error.message : String(error),
        });
      }

      const row = rows[rows.length - 1];
      console.log(
        `${row.experimentId.padEnd(24)} ${pattern.padEnd(5)} ${row.source.padEnd(8)} grounded=${Math.round(row.groundedRate * 100)}% faithful=${row.contradictions.length === 0 ? "Y" : "N"} ${(row.latencyMs / 1000).toFixed(1)}s${row.foreignTerms.length ? ` FOREIGN:${row.foreignTerms.join("/")}` : ""}${row.error ? ` ERROR:${row.error}` : ""}`,
      );
      for (const item of row.ungrounded) console.log(`      근거 없음: ${item.slice(0, 120)}`);
      for (const item of row.contradictions) console.log(`      모순: ${item.slice(0, 160)}`);
    }
  }

  const ok = rows.filter((row) => row.source === "ai");
  const summary = {
    runs: rows.length,
    aiSuccess: `${ok.length}/${rows.length}`,
    groundedRate: ok.length ? `${Math.round((ok.reduce((sum, row) => sum + row.groundedRate, 0) / ok.length) * 100)}%` : "-",
    faithfulRate: ok.length ? `${Math.round((ok.filter((row) => row.contradictions.length === 0).length / ok.length) * 100)}%` : "-",
    foreignTermRuns: rows.filter((row) => row.foreignTerms.length > 0).length,
    headlineTooLong: rows.filter((row) => row.headlineTooLong).length,
    avgLatencyMs: Math.round(rows.reduce((sum, row) => sum + row.latencyMs, 0) / Math.max(1, rows.length)),
  };
  console.log("\n── 요약 ──");
  console.log(JSON.stringify(summary, null, 2));

  const reportDir = path.join(process.cwd(), "evals", "reports");
  fs.mkdirSync(reportDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const suffix = args.label ? `-${args.label.replace(/[^\w-]/g, "_")}` : "";
  const reportPath = path.join(reportDir, `trolley-${stamp}${suffix}.json`);
  fs.writeFileSync(reportPath, JSON.stringify({ createdAt: new Date().toISOString(), args, scoringRows, summary, rows }, null, 2));
  console.log(`\nReport saved: ${reportPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
