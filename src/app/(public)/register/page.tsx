"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";

type AccountType = "user" | "operator";

function RegisterForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/dashboard";
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    district: "",
    address: "",
    farmName: "",
  });

  useEffect(() => {
    authClient.getSession().then(({ data }) => {
      if (data?.session) router.replace("/dashboard");
    }).catch(() => {});
  }, [router]);

  const onChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validate = () => {
    if (!form.name || !form.email || !form.password || !form.phone || !form.district) {
      return "Please fill in all required fields.";
    }
    if (accountType === "operator" && !form.farmName.trim()) {
      return "Farm/Group Name is required for operator accounts.";
    }
    if (form.password.length < 6 || !/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password)) {
      return "Password must be at least 6 characters and include one uppercase and one lowercase letter.";
    }
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      const { error: signUpError } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        // Additional fields are validated/sanitized server-side by BetterAuth hooks.
        role: accountType,
        phone: form.phone.trim(),
        district: form.district,
        address: form.address.trim(),
        farmName: accountType === "operator" ? form.farmName.trim() : "",
        callbackURL: next,
        // Never send isVerified/admin role from client.
      } as unknown as Parameters<typeof authClient.signUp.email>[0]);

      if (signUpError) {
        setError(signUpError.message || "Registration failed.");
        return;
      }

      router.push(next);
      router.refresh();
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl items-center px-4 py-12 sm:py-16">
      <div className="w-full rounded-xl border border-green-100 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-wide text-green-800">Join KrishiHaat</p>
        <h1 className="mt-2 text-2xl font-semibold text-green-950">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">Register as a buyer or an operator. Admin accounts are not public.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Full Name *</label>
            <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.name} onChange={(e) => onChange("name", e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Email *</label>
            <input type="email" className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.email} onChange={(e) => onChange("email", e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Password *</label>
            <input type="password" className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.password} onChange={(e) => onChange("password", e.target.value)} required />
            <p className="mt-1 text-xs text-slate-500">At least 6 characters, with one uppercase and one lowercase letter.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Phone *</label>
              <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.phone} onChange={(e) => onChange("phone", e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">District *</label>
              <select className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.district} onChange={(e) => onChange("district", e.target.value)} required>
                <option value="">Select district</option>
                {BANGLADESH_DISTRICTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Account Type *</label>
            <select className="w-full rounded-md border border-slate-300 px-3 py-2" value={accountType} onChange={(e) => setAccountType(e.target.value as AccountType)}>
              <option value="user">User (Buyer)</option>
              <option value="operator">Operator (Farmer group)</option>
            </select>
          </div>
          {accountType === "operator" && (
            <div>
              <label className="mb-1 block text-sm font-medium">Farm / Group Name *</label>
              <input className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.farmName} onChange={(e) => onChange("farmName", e.target.value)} required />
            </div>
          )}
          <div>
            <label className="mb-1 block text-sm font-medium">Address</label>
            <textarea className="w-full rounded-md border border-slate-300 px-3 py-2" value={form.address} onChange={(e) => onChange("address", e.target.value)} rows={2} />
          </div>

          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

          <button disabled={loading} className="w-full rounded-md bg-green-700 px-4 py-2 font-medium text-white hover:bg-green-800 disabled:opacity-60">
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-4 text-sm text-slate-600">
          Already have an account? <Link href="/login" className="font-medium text-green-700 underline">Login</Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-slate-600">Loading...</main>}>
      <RegisterForm />
    </Suspense>
  );
}
