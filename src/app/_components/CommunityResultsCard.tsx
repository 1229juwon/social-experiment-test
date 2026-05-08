"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { fetchJson } from "@/lib/http";
import { getAxisLabel, type MoralAxis } from "@/lib/moralAxis";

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

const axisTone: Record<MoralAxis, "blue" | "green" | "amber"> = {
  utilitarian: "blue",
  deontological: "amber",
  virtue: "green",
  care: "green",
  autonomy: "amber",
  justice: "blue",
  sanctity: "amber",
};

export function CommunityResultsCard() {
  const [data, setData] = useState<CommunityResultsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const json = await fetchJson<CommunityResultsResponse>("/api/results?limit=5", {
          method: "GET",
        });
        if (!active) return;
        setData(json);
      } catch (error) {
        if (!active) return;
        setData({
          ok: false,
          error: error instanceof Error ? error.message : "Failed to fetch results",
        });
      } finally {
        if (!active) return;
        setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  const normalized = useMemo(() => {
    if (!data || !data.ok) {
    return {
      total: 0,
      counts: {
        utilitarian: 0,
        deontological: 0,
        virtue: 0,
        care: 0,
        autonomy: 0,
        justice: 0,
        sanctity: 0,
      } satisfies Record<MoralAxis, number>,
      recent: [] as RecentResult[],
    };
    }

    const counts: Record<MoralAxis, number> = {
      utilitarian: 0,
      deontological: 0,
      virtue: 0,
      care: 0,
      autonomy: 0,
      justice: 0,
      sanctity: 0,
    };

    for (const item of data.axisCounts) {
      counts[item.axis] = item.count;
    }

    return {
      total: data.total,
      counts,
      recent: data.recent,
    };
  }, [data]);

  const totalLabel = loading
    ? "불러오는 중"
    : normalized.total > 0
      ? `지금까지 ${normalized.total}개의 결과가 저장됐어요.`
      : "아직 저장된 결과가 없어요.";

  const errorMessage = !loading && data && !data.ok ? data.error : null;

  return (
    <Card className="flex flex-col sm:row-span-2 lg:row-span-2">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Badge tone="blue">Community</Badge>
          <CardTitle className="mt-3">다른 사람들의 테스트 결과</CardTitle>
          <CardDescription className="mt-2">{totalLabel}</CardDescription>
        </div>
      </div>

      {errorMessage && (
        <p className="mt-3 text-sm text-danger">
          결과를 불러오지 못했어요: {errorMessage}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(axisTone) as MoralAxis[]).map((axis) => (
          <Badge key={axis} tone={axisTone[axis]}>
            {getAxisLabel(axis)} {normalized.counts[axis]}명
          </Badge>
        ))}
      </div>

      {normalized.recent.length > 0 && (
        <div className="mt-4 grid gap-2">
          {normalized.recent.slice(0, 1).map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-[16px] border border-line bg-surface p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {item.profileName ?? `${getAxisLabel(item.topAxis)} 중심`}
                </p>
              </div>
              <Badge tone={axisTone[item.topAxis]} className="shrink-0">
                {getAxisLabel(item.topAxis)}
              </Badge>
            </div>
          ))}
        </div>
      )}

      {normalized.total === 0 && !loading && (
        <Link href="/experiments" className="mt-5">
          <Button className="w-full" size="lg">
            첫 테스트 시작하기
          </Button>
        </Link>
      )}

      {normalized.total > 0 && (
        <Link href="/experiments" className="mt-5">
          <Button variant="secondary" className="w-full" size="lg">
            나도 테스트하기
          </Button>
        </Link>
      )}
    </Card>
  );
}
