"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/types/domain";
import { OrderCard } from "./order-card";

export function OrderDetailData({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Order>(`/orders/${encodeURIComponent(id)}`);
        if (!mounted) return;
        if (!res.success || !res.data) throw new Error(res.message || "Order not found");
        setOrder(res.data);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Order not found");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-forest-700">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading order…
      </p>
    );
  }
  if (error || !order) {
    return (
      <div className="rounded-xl border border-harvest-200 bg-harvest-50 p-6 text-sm text-harvest-900">
        {error || "Order not found."}
      </div>
    );
  }
  return <OrderCard order={order} />;
}
