"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OrderDetailData } from "@/components/orders/order-detail-data";

export default function OrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id || "";
  return (
    <DashboardShell
      title="Order Details"
      description="A verified snapshot of your pre-order."
      allowedRoles={["user"]}
    >
      {() => (
        <div className="space-y-4">
          <OrderDetailData id={id} />
          <Link
            href="/dashboard/orders"
            className="inline-block text-sm font-semibold text-forest-800 underline-offset-4 hover:underline"
          >
            ← Back to my orders
          </Link>
        </div>
      )}
    </DashboardShell>
  );
}
