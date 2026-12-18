"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { UserOverviewData } from "@/components/dashboard/user-overview-data";

export default function UserOverviewPage() {
  return (
    <DashboardShell
      title="My Overview"
      description="A quick snapshot of your pre-orders and spending."
      allowedRoles={["user"]}
    >
      {(user) => <UserOverviewData userName={user.name || user.email} />}
    </DashboardShell>
  );
}
