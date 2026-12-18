"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, PackageOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Order, PaymentRecord } from "@/types/domain";
import { OrderCard } from "./order-card";
import { PaymentHistoryTable } from "./payment-history-table";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "pending", label: "Pending" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

export function MyOrdersData() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Order[]>("/orders/my");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load orders");
        setOrders(res.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load orders");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!orders) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your orders…
      </p>
    );
  }
  if (!orders.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
        <PackageOpen className="mx-auto h-8 w-8 text-slate-400" />
        <p className="mt-3 font-medium text-slate-800">No pre-orders yet</p>
        <p className="mt-1 text-sm text-slate-600">Browse open harvest batches to place your first pre-order.</p>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter orders by status">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          const count =
            filter.value === "all"
              ? orders.length
              : orders.filter((o) => o.status === filter.value).length;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-green-700 bg-green-700 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
              )}
            >
              {filter.label} ({count})
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <p className="font-medium text-slate-800">No {statusFilter} orders found</p>
          <p className="mt-1 text-sm text-slate-600">Try selecting another status filter.</p>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setStatusFilter("all")}>
            Show all orders
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

export function MyPaymentsData() {
  const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<PaymentRecord[]>("/payments/my");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load payments");
        setPayments(res.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load payments");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!payments) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading payment history…
      </p>
    );
  }
  if (!payments.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
        <PackageOpen className="mx-auto h-8 w-8 text-slate-400" />
        <p className="mt-3 font-medium text-slate-800">No transactions yet</p>
        <p className="mt-1 text-sm text-slate-600">Your SSLCommerz transactions will appear here.</p>
      </div>
    );
  }
  return <PaymentHistoryTable payments={payments} />;
}
