"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { error: signInError } = await authClient.signIn.email({
        email: form.email.trim(),
        password: form.password,
        callbackURL: next,
      });
      if (signInError) {
        const message = signInError.message || "Invalid email or password.";
        setError(message);
        toast.error(message);
        return;
      }
      toast.success("Welcome back to KrishiHaat!");
      router.push(next);
      router.refresh();
    } catch {
      setError("Login failed. Please try again.");
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setError(null);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: next,
      errorCallbackURL: "/login",
    });
  };

  return (
    <main className="mx-auto flex w-full max-w-md items-center px-4 py-12 sm:py-16">
      <Card className="w-full border-line/80">
        <CardContent className="p-7">
          <p className="eyebrow">Welcome back</p>
          <h1 className="page-title mt-2">Login to KrishiHaat</h1>
          <p className="mt-2 text-sm text-muted">Access your dashboard and pre-order harvests.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="login-email">Email</Label>
              <Input id="login-email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
            </div>
            <div>
              <Label htmlFor="login-password">Password</Label>
              <Input id="login-password" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required />
            </div>
            {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-muted">
            <span className="h-px flex-1 bg-line" />
            OR
            <span className="h-px flex-1 bg-line" />
          </div>
          <Button type="button" variant="outline" onClick={onGoogle} className="w-full">
            Continue with Google
          </Button>

          <p className="mt-5 text-sm text-muted">
            New here? <Link href="/register" className="font-semibold text-forest-800 underline underline-offset-4">Create an account</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Loading...</main>}>
      <LoginForm />
    </Suspense>
  );
}
