"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { MyPaymentsData } from "@/components/orders/orders-data";

export default function UserPaymentsPage() {
  return (
    <DashboardShell
      title="Payment History"
      description="All Stripe transactions linked to your account."
      allowedRoles={["user"]}
    >
      {() => <MyPaymentsData />}
    </DashboardShell>
  );
}
