"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { MyOrdersData } from "@/components/orders/orders-data";

export default function UserOrdersPage() {
  return (
    <DashboardShell
      title="My Orders"
      description="Track your pre-orders, payments and delivery status."
      allowedRoles={["user"]}
    >
      {() => <MyOrdersData />}
    </DashboardShell>
  );
}
