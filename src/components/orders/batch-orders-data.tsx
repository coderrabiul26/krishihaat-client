"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, PackageOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { formatKg, formatMoney } from "@/lib/utils";
import type { Order } from "@/types/domain";
import { OrderCard } from "./order-card";

export function BatchOrdersData({
  batchId,
  availableKg,
}: {
  batchId: string;
  availableKg?: number;
}) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setOrders(null);
    setError(null);
    (async () => {
      try {
        const res = await apiFetch<Order[]>(`/batches/${encodeURIComponent(batchId)}/orders`);
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load batch orders");
        setOrders(res.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load batch orders");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [batchId]);

  const summary = useMemo(() => {
    const list = orders ?? [];
    const paidOrders = list.filter((order) => order.paymentStatus === "paid");
    const totalKgSold = paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
    const revenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);
    return {
      totalOrders: list.length,
      paidCount: paidOrders.length,
      totalKgSold,
      revenue,
    };
  }, [orders]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!orders) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading orders…
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total orders</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{summary.totalOrders}</p>
            <p className="mt-0.5 text-xs text-slate-500">{summary.paidCount} paid</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Total kg sold</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{formatKg(summary.totalKgSold)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Kg left</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {typeof availableKg === "number" ? formatKg(availableKg) : "—"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Batch revenue</p>
            <p className="mt-1 text-2xl font-semibold text-green-700">{formatMoney(summary.revenue)}</p>
          </CardContent>
        </Card>
      </div>

      {!orders.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <PackageOpen className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-medium text-slate-800">No pre-orders for this batch</p>
          <p className="mt-1 text-sm text-slate-600">Orders appear here after buyers start pre-ordering.</p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} showBuyerDetails />
          ))}
        </div>
      )}
    </div>
  );
}
