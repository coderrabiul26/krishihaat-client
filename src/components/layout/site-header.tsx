"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Leaf, LogOut, Menu, X, LayoutDashboard, ChevronDown } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/types";
import { cn } from "@/lib/utils";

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
  // Role-aware dashboard entry. /dashboard resolves to the user's dashboard area.
  // Keep explicit mapping so the link always lands on the correct role dashboard.
  if (role === "admin") return "/dashboard/admin/crops";
  if (role === "operator") return "/dashboard/operator/my-batches";
  return "/dashboard/profile";
}

function roleLabel(role: AppUser["role"]) {
  if (role === "admin") return "Admin";
  if (role === "operator") return "Operator";
  return "User";
}

function roleBadgeClass(role: AppUser["role"]) {
  if (role === "admin") return "bg-amber-100 text-amber-900 border-amber-200";
  if (role === "operator") return "bg-blue-100 text-blue-900 border-blue-200";
  return "bg-green-100 text-green-900 border-green-200";
}

function Avatar({ user }: { user: AppUser }) {
  const initial = (user.name || user.email || "U").trim().charAt(0).toUpperCase();
  if (user.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.image}
        alt={user.name || "Profile"}
        className="h-9 w-9 rounded-full border border-green-200 object-cover"
      />
    );
  }
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-green-200 bg-green-700 text-sm font-semibold text-white">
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
    <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="KrishiHaat home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-700 text-white shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold tracking-tight text-green-900">KrishiHaat</span>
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
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-green-50 text-green-800"
                    : "text-slate-700 hover:bg-slate-50 hover:text-green-800",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!authChecked ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-slate-100" />
          ) : user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-sm hover:bg-slate-50"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
                aria-label="Open user menu"
              >
                <Avatar user={user} />
                <span className="max-w-[120px] truncate font-medium text-slate-800">
                  {user.name || "Account"}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                  role="menu"
                >
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name || "KrishiHaat User"}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    <span
                      className={cn(
                        "mt-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-medium",
                        roleBadgeClass(user.role),
                      )}
                    >
                      {roleLabel(user.role)}
                    </span>
                  </div>
                  <div className="py-1">
                    <Link
                      href={dashboardHref(user.role)}
                      className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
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
              <Link
                href="/login"
                className="rounded-md px-4 py-2 text-sm font-medium text-green-800 hover:bg-green-50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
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
        <div id="mobile-nav" className="border-t border-slate-100 bg-white md:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3" aria-label="Mobile navigation">
            {publicLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium",
                    active ? "bg-green-50 text-green-800" : "text-slate-700 hover:bg-slate-50",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-2 border-t border-slate-100 pt-3">
              {!authChecked ? (
                <div className="h-10 animate-pulse rounded-md bg-slate-100" />
              ) : user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-md px-3 py-2">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{user.name || "KrishiHaat User"}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-xs font-medium", roleBadgeClass(user.role))}>
                          {roleLabel(user.role)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={dashboardHref(user.role)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 px-1">
                  <Link href="/login" className="flex-1 rounded-md border border-green-700 px-4 py-2 text-center text-sm font-medium text-green-800 hover:bg-green-50">
                    Login
                  </Link>
                  <Link href="/register" className="flex-1 rounded-md bg-green-700 px-4 py-2 text-center text-sm font-medium text-white hover:bg-green-800">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
