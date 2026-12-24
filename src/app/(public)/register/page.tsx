"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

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
      toast.error(validationError);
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
        const message = signUpError.message || "Registration failed.";
        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Your KrishiHaat account has been created!");
      router.push(next);
      router.refresh();
    } catch {
      setError("Registration failed. Please try again.");
      toast.error("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-2xl items-center px-4 py-12 sm:py-16">
      <Card className="w-full border-line/80">
        <CardContent className="p-7">
          <p className="eyebrow">Join KrishiHaat</p>
          <h1 className="page-title mt-2">Create your account</h1>
          <p className="mt-2 text-sm text-muted">Register as a buyer or an operator. Admin accounts are not public.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="register-name">Full Name *</Label>
              <Input id="register-name" value={form.name} onChange={(e) => onChange("name", e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="register-email">Email *</Label>
              <Input id="register-email" type="email" value={form.email} onChange={(e) => onChange("email", e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="register-password">Password *</Label>
              <Input id="register-password" type="password" value={form.password} onChange={(e) => onChange("password", e.target.value)} required />
              <p className="mt-1.5 text-xs text-muted">At least 6 characters, with one uppercase and one lowercase letter.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="register-phone">Phone *</Label>
                <Input id="register-phone" value={form.phone} onChange={(e) => onChange("phone", e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="register-district">District *</Label>
                <Select id="register-district" value={form.district} onChange={(e) => onChange("district", e.target.value)} required>
                  <option value="">Select district</option>
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="register-account-type">Account Type *</Label>
              <Select id="register-account-type" value={accountType} onChange={(e) => setAccountType(e.target.value as AccountType)}>
                <option value="user">User (Buyer)</option>
                <option value="operator">Operator (Farmer group)</option>
              </Select>
            </div>
            {accountType === "operator" && (
              <div>
                <Label htmlFor="register-farm-name">Farm / Group Name *</Label>
                <Input id="register-farm-name" value={form.farmName} onChange={(e) => onChange("farmName", e.target.value)} required />
              </div>
            )}
            <div>
              <Label htmlFor="register-address">Address</Label>
              <Textarea id="register-address" value={form.address} onChange={(e) => onChange("address", e.target.value)} rows={2} />
            </div>

            {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Creating account..." : "Register"}
            </Button>
          </form>

          <p className="mt-5 text-sm text-muted">
            Already have an account? <Link href="/login" className="font-semibold text-forest-800 underline underline-offset-4">Login</Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="p-8 text-sm text-muted">Loading...</main>}>
      <RegisterForm />
    </Suspense>
  );
}
