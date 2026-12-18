"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AdminBatchesData } from "@/components/dashboard/admin-batches-data";

export default function AdminBatchesPage() {
  return (
    <DashboardShell
      title="All Batches"
      description="Read-only view of every harvest batch on the platform."
      allowedRoles={["admin"]}
    >
      {() => <AdminBatchesData />}
    </DashboardShell>
  );
}
