"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AdminTransactionsData } from "@/components/dashboard/admin-transactions-data";

export default function AdminTransactionsPage() {
  return (
    <DashboardShell
      title="Transactions"
      description="Every payment attempt recorded by SSLCommerz."
      allowedRoles={["admin"]}
    >
      {() => <AdminTransactionsData />}
    </DashboardShell>
  );
}
