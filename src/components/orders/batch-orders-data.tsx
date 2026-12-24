"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, PackageOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { formatKg, formatMoney, orderStatusVariant, paymentStatusVariant } from "@/lib/utils";
import type { Order } from "@/types/domain";
import { StatCard } from "@/components/dashboard/stat-card";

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
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading orders...
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={summary.totalOrders} hint={`${summary.paidCount} paid`} />
        <StatCard label="Total kg sold" value={formatKg(summary.totalKgSold)} />
        <StatCard label="Kg left" value={typeof availableKg === "number" ? formatKg(availableKg) : "-"} />
        <StatCard label="Batch revenue" value={formatMoney(summary.revenue)} emphasis />
      </div>

      {!orders.length ? (
        <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-10 text-center">
          <PackageOpen className="mx-auto h-8 w-8 text-forest-400" />
          <p className="mt-3 font-display font-semibold text-forest-950">No pre-orders for this batch</p>
          <p className="mt-1 text-sm text-muted">Orders appear here after buyers start pre-ordering.</p>
        </div>
      ) : (
        <Card className="overflow-hidden border-line/80">
          <CardContent className="px-0 sm:px-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Buyer Name</TableHead>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Delivery District</TableHead>
                    <TableHead>Delivery Address</TableHead>
                    <TableHead>Quantity (kg)</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Order Status</TableHead>
                    <TableHead>Payment Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.buyerName}</TableCell>
                      <TableCell>{order.buyerPhone}</TableCell>
                      <TableCell>{order.deliveryDistrict}</TableCell>
                      <TableCell className="max-w-[260px]">{order.deliveryAddress}</TableCell>
                      <TableCell>{formatKg(order.quantityKg)}</TableCell>
                      <TableCell>{formatMoney(order.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge variant={orderStatusVariant(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={paymentStatusVariant(order.paymentStatus)}>
                          {order.paymentStatus.replace("_", " ")}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}