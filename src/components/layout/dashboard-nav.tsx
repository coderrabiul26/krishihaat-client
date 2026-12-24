"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  Home,
  LayoutDashboard,
  ListChecks,
  Package,
  PlusCircle,
  ShoppingBag,
  User,
  Users,
  Wheat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AppRole } from "@/types";

type NavItem = { href: string; label: string; icon: typeof User };

const profile: NavItem[] = [{ href: "/dashboard/profile", label: "My Profile", icon: User }];

const byRole: Record<AppRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
    ...profile,
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", label: "Payment History", icon: CreditCard },
  ],
  operator: [
    { href: "/dashboard/operator", label: "Overview", icon: LayoutDashboard },
    ...profile,
    { href: "/dashboard/operator/add-batch", label: "Add Batch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", label: "My Batches", icon: ListChecks },
    { href: "/dashboard/operator/orders", label: "Batch Orders", icon: Package },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    ...profile,
    { href: "/dashboard/admin/crops", label: "Manage Crops", icon: Wheat },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/batches", label: "All Batches", icon: Package },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  ],
};

export function DashboardNav({
  role,
  collapsed = false,
  onNavigate,
}: {
  role: AppRole;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = byRole[role] ?? byRole.user;

  return (
    <nav className="flex h-full flex-col gap-1 p-3" aria-label="Dashboard navigation">
      {!collapsed && (
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest-700">
          Dashboard
        </p>
      )}

      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/dashboard/user" || item.href === "/dashboard/operator" || item.href === "/dashboard/admin"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              collapsed && "justify-center px-2",
              active
                ? "bg-forest-800 text-white shadow-sm"
                : "text-forest-900/80 hover:bg-forest-100/70 hover:text-forest-950",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}

      <div className="mt-auto pt-3">
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "Back to Home" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-forest-800 transition-colors hover:bg-forest-100/70",
            collapsed && "justify-center px-2",
          )}
        >
          <Home className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Back to Home</span>}
        </Link>
      </div>
    </nav>
  );
}
