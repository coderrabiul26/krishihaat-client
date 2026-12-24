"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatMoney } from "@/lib/utils";
import type { AdminStats } from "@/types/dashboard";
import { RevenueChart } from "./revenue-chart";
import { StatCard } from "./stat-card";

const EMPTY_STATS: AdminStats = {
  totalUsers: 0,
  totalOperators: 0,
  pendingOperators: 0,
  totalBatches: 0,
  openBatches: 0,
  totalRevenue: 0,
  revenueByCategory: [],
};

export function AdminOverviewData() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<AdminStats>("/admin/stats");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load platform stats");
        setStats(res.data ?? EMPTY_STATS);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load platform stats");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!stats) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading platform overview…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.totalUsers} hint="All registered accounts" />
        <StatCard
          label="Total operators"
          value={stats.totalOperators}
          hint={`${stats.pendingOperators} waiting for verification`}
        />
        <StatCard label="Total batches" value={stats.totalBatches} hint={`${stats.openBatches} open`} />
        <StatCard label="Total revenue" value={formatMoney(stats.totalRevenue)} hint="Validated payments only" emphasis />
      </div>

      <RevenueChart data={stats.revenueByCategory} />

      <Card className="border-line/80">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="font-semibold text-forest-950">Keep the marketplace healthy</p>
            <p className="mt-1 text-sm text-muted">Review pending operators, batches and transactions from the admin tools.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/admin/users">
                Manage users <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/admin/batches">All batches</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/admin/transactions">Transactions</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
