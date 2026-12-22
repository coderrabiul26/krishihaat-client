"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/types";
import { DashboardAuthContext } from "@/components/layout/dashboard-auth-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) setLoading(true);
    setError(null);
    try {
      const session = await authClient.getSession();
      if (session.error || !session.data?.session) {
        setUser(null);
        return;
      }
      const res = await apiFetch<AppUser>("/users/me");
      if (!res.success || !res.data) {
        throw new Error(res.message || "Failed to load profile");
      }
      setUser(res.data);
    } catch (e) {
      setUser(null);
      setError(e instanceof Error ? e.message : "Failed to load your account.");
    } finally {
      if (!options?.silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({ user, loading, error, refreshUser }),
    [user, loading, error, refreshUser],
  );

  return <DashboardAuthContext.Provider value={value}>{children}</DashboardAuthContext.Provider>;
}
