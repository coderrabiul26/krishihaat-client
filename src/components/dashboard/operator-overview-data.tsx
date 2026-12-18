"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatKg, formatMoney } from "@/lib/utils";
import type { AppUser } from "@/types";
import type { OperatorStats } from "@/types/dashboard";
import { StatCard } from "./stat-card";

export function OperatorOverviewData({ user }: { user: AppUser }) {
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<OperatorStats>("/operator/stats");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load operator stats");
        setStats(res.data ?? null);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load your overview");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!stats) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your overview…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {!user.isVerified && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-700" />
            <div>
              <p className="font-medium text-amber-950">Your account is waiting for admin verification.</p>
              <p className="mt-1 text-sm text-amber-800">
                You can review your batches, but creating or editing batches is disabled until an admin verifies you.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/profile">Review profile</Link>
          </Button>
        </div>
      )}

      <div>
        <p className="text-sm text-slate-600">
          {user.farmName ? `${user.farmName} · ` : ""}{user.name || user.email}
        </p>
        <p className="mt-1 text-xs text-slate-500">Stats are aggregated from your own batches, orders and validated payments.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total batches" value={stats.totalBatches} hint="All batches you created" />
        <StatCard label="Open batches" value={stats.openBatches} hint="Accepting pre-orders" />
        <StatCard label="Total kg sold" value={formatKg(stats.totalKgSold)} hint="Sold + dispatched + delivered" />
        <StatCard label="Total revenue" value={formatMoney(stats.totalRevenue)} hint="Validated payments only" emphasis />
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="font-medium text-slate-900">{stats.totalOrders} batch orders received</p>
            <p className="mt-1 text-sm text-slate-600">{stats.paidOrders} of them have paid payments.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/operator/add-batch">
                Add batch <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/operator/my-batches">My batches</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/dashboard/operator/orders">Batch orders</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
