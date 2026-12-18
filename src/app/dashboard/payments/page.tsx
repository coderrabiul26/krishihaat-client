"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { MyPaymentsData } from "@/components/orders/orders-data";

export default function PaymentHistoryPage() {
  return (
    <DashboardShell
      title="Payment History"
      description="All SSLCommerz transactions linked to your account."
      allowedRoles={["user"]}
    >
      {() => <MyPaymentsData />}
    </DashboardShell>
  );
}
