import type { MoralAxis } from "@/lib/trolleyTests";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AxisCount = {
  axis: MoralAxis;
  count: number;
};

type RecentResult = {
  id: string;
  title: string;
  topAxis: MoralAxis;
  profileName: string | null;
  createdAt: string | null;
};

type CommunityResultsResponse =
  | {
      ok: true;
      total: number;
      axisCounts: AxisCount[];
      recent: RecentResult[];
    }
  | {
      ok: false;
      error: string;
    };

type SqlTag = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;

function isMoralAxis(value: unknown): value is MoralAxis {
  return value === "utilitarian" || value === "deontological" || value === "duty";
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null;
  return value as Record<string, unknown>;
}

function toNumber(value: unknown) {
  const numeric = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function toStringOrNull(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (value instanceof Date) return value.toISOString();
  return null;
}

function parseLimit(url: string) {
  const { searchParams } = new URL(url);
  const raw = searchParams.get("limit");
  const parsed = raw ? Number.parseInt(raw, 10) : 5;
  if (!Number.isFinite(parsed)) return 5;
  return Math.min(20, Math.max(1, parsed));
}

async function hasColumn(
  sql: SqlTag,
  schema: string,
  table: string,
  column: string,
): Promise<boolean> {
  const rows = await sql`
    SELECT 1 as ok
    FROM information_schema.columns
    WHERE table_schema = ${schema}
      AND table_name = ${table}
      AND column_name = ${column}
    LIMIT 1
  `;

  return Array.isArray(rows) && rows.length > 0;
}

export async function GET(request: Request) {
  const limit = parseLimit(request.url);

  try {
    const db = (await import("@/lib/db")) as { sql: SqlTag };
    const { sql } = db;

    const axisRows = await sql`
      SELECT top_axis, COUNT(*)::int AS count
      FROM neondb.test_results
      GROUP BY top_axis
    `;

    const axisCounts: AxisCount[] = (Array.isArray(axisRows) ? axisRows : [])
      .map((row) => {
        const record = asRecord(row);
        return {
          axis: record?.top_axis,
          count: toNumber(record?.count),
        };
      })
      .filter((item) => isMoralAxis(item.axis))
      .map((item) => ({ axis: item.axis as MoralAxis, count: item.count }));

    const total = axisCounts.reduce((sum, item) => sum + item.count, 0);

    const createdAtExists = await hasColumn(sql, "neondb", "test_results", "created_at");

    const recentRows = createdAtExists
      ? await sql`
          SELECT
            id,
            title,
            top_axis,
            analysis->'coreDiscovery'->>'profileName' AS profile_name,
            created_at
          FROM neondb.test_results
          ORDER BY created_at DESC
          LIMIT ${limit}
        `
      : await sql`
          SELECT
            id,
            title,
            top_axis,
            analysis->'coreDiscovery'->>'profileName' AS profile_name
          FROM neondb.test_results
          LIMIT ${limit}
        `;

    const recent: RecentResult[] = (Array.isArray(recentRows) ? recentRows : [])
      .map((row) => {
        const record = asRecord(row);
        const id = toStringOrNull(record?.id) ?? String(record?.id ?? "");
        const title = toStringOrNull(record?.title) ?? String(record?.title ?? "");

        return {
          id,
          title,
          topAxis: record?.top_axis,
          profileName: toStringOrNull(record?.profile_name),
          createdAt: toStringOrNull(record?.created_at),
        };
      })
      .filter((item) => item.id.length > 0 && item.title.length > 0 && isMoralAxis(item.topAxis))
      .map((item) => ({ ...item, topAxis: item.topAxis as MoralAxis }));

    const payload: CommunityResultsResponse = {
      ok: true,
      total,
      axisCounts,
      recent,
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Results fetch error:", error);

    const payload: CommunityResultsResponse = {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to fetch results",
    };

    return NextResponse.json(payload, {
      status: 500,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
}
