"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Leaf, LogOut, Menu, X, LayoutDashboard, ChevronDown } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/layout/role-badge";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function dashboardHref(role: AppUser["role"]) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}

function Avatar({ user }: { user: AppUser }) {
  const initial = (user.name || user.email || "U").trim().charAt(0).toUpperCase();
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name || "Profile"}
        className="h-9 w-9 rounded-full border border-forest-200 object-cover"
      />
    );
  }
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-forest-200 bg-forest-700 text-sm font-semibold text-white">
      {initial}
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await authClient.getSession();
        if (!session.data?.session) {
          if (mounted) {
            setUser(null);
            setAuthChecked(true);
          }
          return;
        }
        const res = await apiFetch<AppUser>("/users/me");
        if (mounted) setUser(res.data ?? null);
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setAuthChecked(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const logout = async () => {
    await authClient.signOut();
    setUser(null);
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="KrishiHaat home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-700 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight text-forest-950">KrishiHaat</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {publicLinks.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-soft-green text-forest-900 shadow-[inset_0_-2px_0_0_#CFA03E]"
                    : "text-ink/80 hover:bg-soft-green hover:text-forest-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!authChecked ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-forest-100/80" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-3 text-sm transition-colors hover:border-forest-300 hover:bg-soft-green"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Open user menu"
              >
                <Avatar user={user} />
                <span className="max-w-[120px] truncate font-medium text-forest-950">
                  {user.name || "Account"}
                </span>
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-line bg-surface p-2 shadow-card-hover"
                  role="menu"
                >
                  <div className="border-b border-line px-3 py-3">
                    <p className="truncate text-sm font-semibold text-forest-950">{user.name || "KrishiHaat User"}</p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                    <div className="mt-2">
                      <RoleBadge role={user.role} />
                    </div>
                  </div>
                  <div className="py-1">
                    <Link
                      href={dashboardHref(user.role)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-soft-green"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                      role="menuitem"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Button asChild variant="outline">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-line p-2 text-forest-900 hover:bg-soft-green md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div id="mobile-nav" className="border-t border-line bg-surface md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3" aria-label="Mobile navigation">
            {publicLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-medium",
                    active ? "bg-soft-green text-forest-900" : "text-ink/80 hover:bg-soft-green",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-line pt-3">
              {!authChecked ? (
                <div className="h-10 animate-pulse rounded-md bg-forest-100/80" />
              ) : user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-lg px-3 py-2">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-forest-950">{user.name || "KrishiHaat User"}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <RoleBadge role={user.role} />
                      </div>
                    </div>
                  </div>
                  <Link
                    href={dashboardHref(user.role)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-soft-green"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 px-1">
                  <Button asChild variant="outline" className="flex-1">
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild className="flex-1">
                    <Link href="/register">Register</Link>
                  </Button>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
