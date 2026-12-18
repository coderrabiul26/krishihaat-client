"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AdminOverviewData } from "@/components/dashboard/admin-overview-data";

export default function AdminOverviewPage() {
  return (
    <DashboardShell
      title="Admin Overview"
      description="Platform totals and aggregated marketplace activity."
      allowedRoles={["admin"]}
    >
      {() => <AdminOverviewData />}
    </DashboardShell>
  );
}
