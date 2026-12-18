"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";
import type { AppUser } from "@/types";

function overviewHref(role: AppUser["role"] | undefined) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  if (role === "user") return "/dashboard/user";
  return "/dashboard/profile";
}

export default function DashboardPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Checking session...");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data, error } = await authClient.getSession();
        if (!mounted) return;
        if (error || !data?.session) {
          router.replace("/login?next=/dashboard");
          return;
        }

        setStatus("Redirecting to your dashboard...");
        try {
          const profile = await apiFetch<AppUser>("/users/me");
          if (!mounted) return;
          router.replace(overviewHref(profile.data?.role));
        } catch {
          if (mounted) router.replace("/dashboard/profile");
        }
      } catch {
        if (mounted) router.replace("/login?next=/dashboard");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [router]);

  return <main className="p-8 text-sm text-slate-600">{status}</main>;
}
