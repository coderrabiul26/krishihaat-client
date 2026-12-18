"use client";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AdminUsersData } from "@/components/dashboard/admin-users-data";

export default function AdminUsersPage() {
  return (
    <DashboardShell
      title="Manage Users"
      description="Review accounts and verify operator partners."
      allowedRoles={["admin"]}
    >
      {() => <AdminUsersData />}
    </DashboardShell>
  );
}
