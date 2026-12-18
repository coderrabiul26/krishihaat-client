"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { formatKg, formatMoney } from "@/lib/utils";
import type { Order, PaymentRecord } from "@/types/domain";
import { StatCard } from "./stat-card";

const COMPLETED_ORDER_STATUSES = new Set(["confirmed", "dispatched", "delivered"]);

export function UserOverviewData({ userName }: { userName: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [ordersRes, paymentsRes] = await Promise.all([
          apiFetch<Order[]>("/orders/my"),
          apiFetch<PaymentRecord[]>("/payments/my"),
        ]);
        if (!mounted) return;
        if (!ordersRes.success) throw new Error(ordersRes.message || "Could not load orders");
        if (!paymentsRes.success) throw new Error(paymentsRes.message || "Could not load payments");
        setOrders(ordersRes.data ?? []);
        setPayments(paymentsRes.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load your overview");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const orderList = orders ?? [];
    const paymentList = payments ?? [];
    return {
      totalOrders: orderList.length,
      activeOrders: orderList.filter((order) => ["confirmed", "dispatched"].includes(order.status)).length,
      totalKgPurchased: orderList
        .filter((order) => COMPLETED_ORDER_STATUSES.has(order.status))
        .reduce((sum, order) => sum + Number(order.quantityKg || 0), 0),
      totalSpent: paymentList
        .filter((payment) => payment.status === "VALID")
        .reduce((sum, payment) => sum + Number(payment.amount || 0), 0),
    };
  }, [orders, payments]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!orders || !payments) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your overview…
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-600">Welcome back, {userName || "buyer"}.</p>
        <p className="mt-1 text-xs text-slate-500">Stats below are calculated from your own orders and validated payments.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={stats.totalOrders} hint="All of your pre-orders" />
        <StatCard label="Active orders" value={stats.activeOrders} hint="Confirmed or dispatched" />
        <StatCard label="Total kg purchased" value={formatKg(stats.totalKgPurchased)} hint="Confirmed, dispatched, delivered" />
        <StatCard label="Total spent" value={formatMoney(stats.totalSpent)} hint="Validated payments only" emphasis />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/dashboard/user/orders">
            View my orders <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/user/payments">Payment history</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/batches">Browse harvest batches</Link>
        </Button>
      </div>
    </div>
  );
}
