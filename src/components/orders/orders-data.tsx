"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, PackageOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import {
  cn,
  formatDate,
  formatDateTime,
  formatKg,
  formatMoney,
  orderStatusVariant,
  paymentStatusVariant,
} from "@/lib/utils";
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
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your orders…
      </p>
    );
  }
  if (!orders.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-10 text-center">
        <PackageOpen className="mx-auto h-8 w-8 text-forest-400" />
        <p className="mt-3 font-display font-semibold text-forest-950">No pre-orders yet</p>
        <p className="mt-1 text-sm text-muted">Browse open harvest batches to place your first pre-order.</p>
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
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-forest-800 bg-forest-700 text-white shadow-sm"
                  : "border-line bg-surface text-forest-900 hover:bg-soft-green",
              )}
            >
              {filter.label} ({count})
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-8 text-center">
          <p className="font-semibold text-forest-950">No {statusFilter} orders found</p>
          <p className="mt-1 text-sm text-muted">Try selecting another status filter.</p>
          <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setStatusFilter("all")}>
            Show all orders
          </Button>
        </div>
      ) : (
        <>
          <Card className="hidden overflow-hidden border-line/80 lg:block">
            <CardContent className="px-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Batch / Crop</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Delivery</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Transaction</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {order.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={order.image}
                                alt={order.batchTitle}
                                className="h-12 w-12 shrink-0 rounded-lg border border-line object-cover"
                                loading="lazy"
                              />
                            ) : null}
                            <div className="min-w-0">
                              <p className="font-semibold text-forest-950">{order.batchTitle}</p>
                              <p className="text-sm">{order.cropName}</p>
                              <p className="text-xs text-muted">{order.farmName}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{formatKg(order.quantityKg)}</p>
                          <p className="text-xs text-muted">
                            {formatMoney(order.pricePerKg)} per kg · harvest {formatDate(order.harvestDate)}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{order.deliveryDistrict}</p>
                          <p className="text-xs text-muted">{order.deliveryAddress}</p>
                        </TableCell>
                        <TableCell>
                          <p className="font-semibold text-forest-800">{formatMoney(order.totalAmount)}</p>
                          <p className="text-xs text-muted">Delivery {formatMoney(order.deliveryCharge)}</p>
                        </TableCell>
                        <TableCell>
                          <Badge variant={orderStatusVariant(order.status)}>{order.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={paymentStatusVariant(order.paymentStatus)}>
                            {order.paymentStatus.replace("_", " ")}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted">
                          <p>{formatDateTime(order.createdAt)}</p>
                          <p className="font-mono">{order.tranId}</p>
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/batches/${order.batchId}`}
                            className="text-sm font-medium text-forest-800 underline-offset-4 hover:underline"
                          >
                            View batch details
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:hidden">
            {filteredOrders.map((order) => (
              <OrderCard key={order.id} order={order} showImage />
            ))}
          </div>
        </>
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
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading payment history…
      </p>
    );
  }
  if (!payments.length) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-10 text-center">
        <PackageOpen className="mx-auto h-8 w-8 text-forest-400" />
        <p className="mt-3 font-display font-semibold text-forest-950">No transactions yet</p>
        <p className="mt-1 text-sm text-muted">Your Stripe transactions will appear here.</p>
      </div>
    );
  }
  return <PaymentHistoryTable payments={payments} />;
}
