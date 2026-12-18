"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function DashboardPage() {
  const router = useRouter();
  const [status, setStatus] = useState("Checking session...");

  useEffect(() => {
    let mounted = true;
    authClient
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error || !data?.session) {
          router.replace("/login?next=/dashboard");
          return;
        }
        setStatus("Redirecting to your dashboard...");
        router.replace("/dashboard/profile");
      })
      .catch(() => {
        if (mounted) router.replace("/login?next=/dashboard");
      });
    return () => {
      mounted = false;
    };
  }, [router]);

  return <main className="p-8 text-sm text-slate-600">{status}</main>;
}
