"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Home, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/types";
import { cn } from "@/lib/utils";
import { DashboardNav } from "./dashboard-nav";
import { RoleBadge } from "./role-badge";
import { UserAvatar } from "./user-avatar";
import { Button } from "@/components/ui/button";
import { useDashboardAuth } from "./dashboard-auth-context";

export function DashboardShell({
  children,
  allowedRoles,
  title,
  description,
}: {
  children: (user: AppUser) => React.ReactNode;
  allowedRoles?: AppUser["role"][];
  title: string;
  description?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const auth = useDashboardAuth();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    // Reuse dashboard-layout auth when available to avoid a session + /users/me
    // refetch on every dashboard navigation (each page mounts its own shell).
    if (auth) {
      if (auth.loading) return;
      if (!auth.user) {
        if (auth.error) {
          setError(auth.error);
          setLoading(false);
          return;
        }
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (allowedRoles && !allowedRoles.includes(auth.user.role)) {
        router.replace("/dashboard");
        return;
      }
      setUser(auth.user);
      setError(auth.error);
      setLoading(false);
      return;
    }

    let mounted = true;
    (async () => {
      const session = await authClient.getSession();
      if (!session.data?.session) {
        router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      try {
        const res = await apiFetch<AppUser>("/users/me");
        if (mounted) setUser(res.data ?? null);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Failed to load your account.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router, pathname, allowedRoles, auth]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const logout = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return <main className="px-4 py-10 text-sm text-muted">Loading dashboard...</main>;
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <p className="font-semibold text-red-800">Unable to load dashboard.</p>
          <p className="mt-2 text-sm text-red-700">{error || "Please login again."}</p>
          <div className="mt-4 flex gap-3">
            <Button asChild variant="outline"><Link href="/">Home</Link></Button>
            <Button asChild variant="outline"><Link href={`/login?next=${encodeURIComponent(pathname)}`}>Go to login</Link></Button>
          </div>
        </div>
      </main>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-2xl border border-harvest-200 bg-harvest-50 p-6">
          <p className="font-display text-lg font-semibold text-harvest-900">Forbidden</p>
          <p className="mt-2 text-sm text-harvest-800">This page is not available for your account role.</p>
          <div className="mt-4 flex gap-3">
            <Button asChild variant="outline"><Link href="/dashboard">Go to my dashboard</Link></Button>
            <Button asChild variant="outline"><Link href="/">Home</Link></Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="w-full px-4 py-6">
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        {/* Dashboard top bar: user photo, name, role, Home link */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/70 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex rounded-lg border border-line p-2 text-forest-900 hover:bg-soft-green md:hidden"
              aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden rounded-lg border border-line p-2 text-forest-900 hover:bg-soft-green md:inline-flex"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <span className="font-display text-base font-semibold text-forest-950">KrishiHaat Dashboard</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-forest-900 hover:bg-soft-green"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Home</span>
            </Link>
            <div className="flex items-center gap-2 border-l border-line pl-3">
              <UserAvatar user={user} />
              <div className="hidden text-sm sm:block">
                <p className="font-semibold text-forest-950">{user.name || user.email}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <RoleBadge role={user.role} />
                  {user.role === "operator" && !user.isVerified && (
                    <span className="text-xs font-medium text-harvest-700">unverified</span>
                  )}
                </div>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>Logout</Button>
          </div>
        </div>

        <div className="flex min-h-[520px]">
          {/* Collapsible sidebar (desktop) */}
          <aside
            className={cn(
              "hidden shrink-0 border-r border-line bg-soft-green/40 transition-all duration-200 md:block",
              collapsed ? "w-16" : "w-60",
            )}
          >
            <DashboardNav role={user.role} collapsed={collapsed} />
          </aside>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-40 md:hidden">
              <button
                type="button"
                aria-label="Close dashboard menu"
                className="absolute inset-0 bg-forest-950/50"
                onClick={() => setMobileOpen(false)}
              />
              <aside className="absolute left-0 top-0 h-full w-64 border-r border-line bg-surface shadow-elevated">
                <DashboardNav role={user.role} onNavigate={() => setMobileOpen(false)} />
              </aside>
            </div>
          )}

          <div className="min-w-0 flex-1 bg-canvas/40 p-5 sm:p-6">
            <div className="mb-6 border-b border-line pb-5">
              <p className="eyebrow">KrishiHaat Dashboard</p>
              <h1 className="section-title mt-1">{title}</h1>
              {description && <p className="mt-1.5 text-sm text-muted">{description}</p>}
            </div>
            {children(user)}
          </div>
        </div>
      </div>
    </div>
  );
}
