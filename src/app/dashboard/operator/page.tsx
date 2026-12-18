"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { OperatorOverviewData } from "@/components/dashboard/operator-overview-data";

export default function OperatorOverviewPage() {
  return (
    <DashboardShell
      title="Operator Overview"
      description="Your batches, orders and verified revenue at a glance."
      allowedRoles={["operator"]}
    >
      {(user) => <OperatorOverviewData user={user} />}
    </DashboardShell>
  );
}
