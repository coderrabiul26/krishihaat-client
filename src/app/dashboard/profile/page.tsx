"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import type { AppUser } from "@/types";
import { useDashboardAuth } from "@/components/layout/dashboard-auth-context";

function ProfileForm({ initialUser }: { initialUser: AppUser }) {
  const [user, setUser] = useState<AppUser>(initialUser);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const dashboardAuth = useDashboardAuth();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await apiFetch<AppUser>("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: user.name,
          phone: user.phone ?? "",
          district: user.district ?? "",
          address: user.address ?? "",
          farmName: user.farmName ?? "",
          image: user.image ?? "",
        }),
      });
      setUser(res.data ?? user);
      setMessage("Profile updated.");
      // Keep dashboard shell/top bar in sync after profile edits.
      await dashboardAuth?.refreshUser();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl">
      {user.role === "operator" && !user.isVerified && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </div>
      )}

      <form onSubmit={save} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email (read-only)</label>
            <input className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2" value={user.email} readOnly />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Phone</label>
            <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={user.phone ?? ""} onChange={(e) => setUser({ ...user, phone: e.target.value })} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">District</label>
            <select className="w-full rounded-md border border-slate-300 px-3 py-2" value={user.district ?? ""} onChange={(e) => setUser({ ...user, district: e.target.value })}>
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Address</label>
          <textarea className="w-full rounded-md border border-slate-300 px-3 py-2" rows={2} value={user.address ?? ""} onChange={(e) => setUser({ ...user, address: e.target.value })} />
        </div>
        {user.role === "operator" && (
          <div>
            <label className="mb-1 block text-sm font-medium">Farm / Group Name</label>
            <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={user.farmName ?? ""} onChange={(e) => setUser({ ...user, farmName: e.target.value })} />
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium">Photo URL</label>
          <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={user.image ?? ""} onChange={(e) => setUser({ ...user, image: e.target.value })} />
          <p className="mt-1 text-xs text-slate-500">This photo appears in the navbar and dashboard top bar.</p>
        </div>
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">{message}</p>}
        <button disabled={saving} className="rounded-md bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <DashboardShell
      title="My Profile"
      description="Update your personal and farm details."
    >
      {(user) => <ProfileForm initialUser={user} />}
    </DashboardShell>
  );
}
