"use client";

import { useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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
        <div className="mb-4 rounded-xl border border-harvest-200 bg-harvest-50 px-4 py-3 text-sm font-medium text-harvest-900">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </div>
      )}

      <form onSubmit={save} className="surface-card space-y-5 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="profile-name">Name</Label>
            <Input id="profile-name" value={user.name} onChange={(e) => setUser({ ...user, name: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="profile-email">Email (read-only)</Label>
            <Input id="profile-email" value={user.email} readOnly className="bg-soft-green/50 text-muted" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="profile-phone">Phone</Label>
            <Input id="profile-phone" value={user.phone ?? ""} onChange={(e) => setUser({ ...user, phone: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="profile-district">District</Label>
            <Select id="profile-district" value={user.district ?? ""} onChange={(e) => setUser({ ...user, district: e.target.value })}>
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="profile-address">Address</Label>
          <Textarea id="profile-address" rows={2} value={user.address ?? ""} onChange={(e) => setUser({ ...user, address: e.target.value })} />
        </div>
        {user.role === "operator" && (
          <div>
            <Label htmlFor="profile-farm-name">Farm / Group Name</Label>
            <Input id="profile-farm-name" value={user.farmName ?? ""} onChange={(e) => setUser({ ...user, farmName: e.target.value })} />
          </div>
        )}
        <div>
          <Label htmlFor="profile-photo-url">Photo URL</Label>
          <Input id="profile-photo-url" value={user.image ?? ""} onChange={(e) => setUser({ ...user, image: e.target.value })} />
          <p className="mt-1 text-xs text-muted">This photo appears in the navbar and dashboard top bar.</p>
        </div>
        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-lg border border-forest-200 bg-soft-green px-3 py-2 text-sm font-medium text-forest-800">{message}</p>}
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </Button>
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
