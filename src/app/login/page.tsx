"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";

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
        setError(signInError.message || "Invalid email or password.");
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Login failed. Please try again.");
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
      <div className="w-full rounded-xl border border-green-100 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-green-800">Welcome back</p>
        <h1 className="mt-2 text-2xl font-semibold text-green-950">Login to KrishiHaat</h1>
        <p className="mt-1 text-sm text-slate-600">Access your dashboard and pre-order harvests.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input type="email" className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input type="password" className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required />
          </div>
          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-md bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="my-4 text-center text-xs text-slate-500">OR</div>
        <button onClick={onGoogle} className="w-full rounded-md border border-slate-300 px-4 py-2 font-medium hover:bg-slate-50">
          Continue with Google
        </button>

        <p className="mt-4 text-sm text-slate-600">
          New here? <Link href="/register" className="font-medium text-green-700 underline">Create an account</Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-slate-600">Loading...</main>}>
      <LoginForm />
    </Suspense>
  );
}
