import { isMoralAxis, type MoralAxis } from "@/lib/moralAxis";
import { isDatabaseConfigured, sql } from "@/lib/db";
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

export async function GET(request: Request) {
  const limit = parseLimit(request.url);

  if (!isDatabaseConfigured()) {
    const empty: CommunityResultsResponse = { ok: true, total: 0, axisCounts: [], recent: [] };
    return NextResponse.json(empty, { headers: { "Cache-Control": "no-store" } });
  }

  try {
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

    const recentRows = await sql`
      SELECT
        id,
        title,
        top_axis,
        analysis->'coreDiscovery'->>'profileName' AS profile_name,
        created_at
      FROM neondb.test_results
      ORDER BY created_at DESC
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
      // DB 오류 메시지(접속 정보 등)는 로그에만 남긴다.
      error: "Failed to fetch results",
    };

    return NextResponse.json(payload, {
      status: 500,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  }
}
