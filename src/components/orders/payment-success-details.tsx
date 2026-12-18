"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Order } from "@/types/domain";
import { OrderCard } from "./order-card";

export function PaymentSuccessDetails({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Order>(`/orders/${encodeURIComponent(orderId)}`);
        if (mounted && res.success && res.data) setOrder(res.data);
      } catch {
        // The result page still shows the transaction id and a link to My Orders.
      }
    })();
    return () => {
      mounted = false;
    };
  }, [orderId]);

  if (!order) return null;
  return <OrderCard order={order} />;
}
