"use client";

import { useEffect, useState } from "react";
import { Loader2, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { AdminUser } from "@/types/dashboard";

const ROLE_FILTERS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
] as const;

function UserPhoto({ user }: { user: AdminUser }) {
  if (user.image) {
    return (
      // Better Auth stores arbitrary profile image URLs, so a plain img is intentional here.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.image} alt="" className="h-10 w-10 rounded-full object-cover" />
    );
  }
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-forest-200 bg-forest-100 text-sm font-semibold text-forest-800">
      {(user.name || user.email || "?").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AdminUsersData() {
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [role, setRole] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setUsers(null);
    setError(null);
    (async () => {
      try {
        const query = role ? `?role=${encodeURIComponent(role)}` : "";
        const res = await apiFetch<AdminUser[]>(`/admin/users${query}`);
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load users");
        setUsers(res.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load users");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [role]);

  async function toggleVerification(user: AdminUser) {
    setBusyId(user.id);
    try {
      const res = await apiFetch<AdminUser>(`/admin/users/${encodeURIComponent(user.id)}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ isVerified: !user.isVerified }),
      });
      if (!res.success || !res.data) throw new Error(res.message || "Could not update verification");
      const updated = res.data;
      setUsers((current) =>
        current ? current.map((item) => (item.id === updated.id ? updated : item)) : current,
      );
      toast.success(updated.isVerified ? "Operator verified." : "Operator unverified.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update verification");
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!users) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading users…
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="role-filter" className="text-sm font-medium text-forest-900">
          Filter by role
        </label>
        <Select id="role-filter" value={role} onChange={(e) => setRole(e.target.value)} className="w-44">
          {ROLE_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </Select>
        <p className="text-sm text-muted">{users.length} account{users.length === 1 ? "" : "s"}</p>
      </div>

      {!users.length ? (
        <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-forest-400" />
          <p className="mt-3 font-display font-semibold text-forest-950">No users found</p>
          <p className="mt-1 text-sm text-muted">Try another role filter.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Verification</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell><UserPhoto user={user} /></TableCell>
                  <TableCell className="font-medium">{user.name || "—"}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell><Badge variant="blue">{user.role}</Badge></TableCell>
                  <TableCell>{user.district || "—"}</TableCell>
                  <TableCell>{formatDate(user.createdAt)}</TableCell>
                  <TableCell>
                    {user.role === "operator" ? (
                      <Badge variant={user.isVerified ? "green" : "amber"}>
                        {user.isVerified ? "Verified" : "Pending"}
                      </Badge>
                    ) : (
                      <span className="text-forest-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {user.role === "operator" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant={user.isVerified ? "outline" : "default"}
                        disabled={busyId === user.id}
                        onClick={() => toggleVerification(user)}
                      >
                        {busyId === user.id
                          ? "Saving…"
                          : user.isVerified
                            ? "Unverify"
                            : "Verify"}
                      </Button>
                    ) : (
                      <span className="text-forest-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
