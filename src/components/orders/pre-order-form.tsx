"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import { cn, formatKg, formatMoney, isBangladeshDatePassed } from "@/lib/utils";
import type { AppUser } from "@/types";
import type { Batch, CreateOrderResult } from "@/types/domain";

type Props = { batch: Batch };

export function PreOrderForm({ batch }: Props) {
  const router = useRouter();
  const maxKg = Math.max(0, Math.min(batch.availableKg, 100000));
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);
  const [quantity, setQuantity] = useState(String(batch.minOrderKg));
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await authClient.getSession();
        if (!session.data?.session) {
          if (mounted) setUser(null);
          return;
        }
        const res = await apiFetch<AppUser>("/users/me");
        if (!mounted) return;
        const me = res.data ?? null;
        setUser(me);
        if (me) {
          if (me.district) setDistrict((prev) => prev || me.district || "");
          if (me.address) setAddress((prev) => prev || me.address || "");
          if (me.phone) setPhone((prev) => prev || me.phone || "");
        }
      } catch {
        if (mounted) setUser(null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const amount = Number(quantity);
  const { subtotal, deliveryCharge, total } = useMemo(() => {
    const qty = Number.isFinite(amount) ? amount : 0;
    return {
      subtotal: qty * batch.pricePerKg,
      deliveryCharge: batch.deliveryCharge,
      total: qty * batch.pricePerKg + batch.deliveryCharge,
    };
  }, [amount, batch.pricePerKg, batch.deliveryCharge]);

  const harvestPassed = isBangladeshDatePassed(batch.harvestDate);
  const closed = batch.status !== "open" || batch.availableKg <= 0 || harvestPassed;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting) return;

    if (!user) {
      toast.error("Please sign in as a buyer to pre-order");
      router.push(`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`);
      return;
    }

    if (user.role !== "user") {
      toast.error("Only buyers can place orders.");
      return;
    }

    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < batch.minOrderKg || qty > maxKg) {
      toast.error(`Quantity must be between ${batch.minOrderKg} and ${maxKg} kg`);
      return;
    }
    if (!district || !address.trim() || !phone.trim()) {
      toast.error("Please fill in all delivery details");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<CreateOrderResult>("/orders", {
        method: "POST",
        body: JSON.stringify({
          batchId: batch.id,
          quantityKg: qty,
          deliveryDistrict: district,
          deliveryAddress: address.trim(),
          buyerPhone: phone.trim(),
        }),
      });
      if (!res.success || !res.data?.gatewayUrl) {
        throw new Error(res.message || "Could not start payment");
      }
      window.location.assign(res.data.gatewayUrl);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not start payment";
      if (/log in|sign in|unauthorized/i.test(message)) {
        toast.error("Please sign in as a buyer to pre-order");
        router.push(`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`);
        return;
      }
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border-green-200 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <ShoppingBasket className="h-5 w-5 text-green-700" />
          Pre-order this harvest
        </CardTitle>
      </CardHeader>
      <CardContent>
        {closed ? (
          <div className="space-y-3">
            <Badge variant={batch.status === "cancelled" || batch.availableKg <= 0 ? "red" : "amber"}>
              {batch.status !== "open"
                ? `Batch ${batch.status}`
                : batch.availableKg <= 0
                  ? "Sold out"
                  : "Harvest date passed"}
            </Badge>
            <p className="text-sm text-slate-600">
              {batch.status !== "open"
                ? "This batch is not accepting pre-orders."
                : batch.availableKg <= 0
                  ? "All stock for this batch has been reserved."
                  : "Pre-orders are closed because the expected harvest date has passed."}
            </p>
          </div>
        ) : authLoading ? (
          <p className="flex items-center gap-2 text-sm text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking account...
          </p>
        ) : !user ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Sign in with a buyer account to pre-order from this harvest batch and pay securely via SSLCommerz.
            </p>
            <Button asChild className="w-full">
              <Link href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`}>
                <Lock className="mr-2 h-4 w-4" />
                Sign in to pre-order
              </Link>
            </Button>
          </div>
        ) : user.role !== "user" ? (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Only buyers can place orders.
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="buyerName">Buyer name</Label>
                <Input id="buyerName" value={user.name || ""} readOnly className="bg-slate-50 text-slate-600" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="buyerEmail">Buyer email</Label>
                <Input id="buyerEmail" value={user.email} readOnly className="bg-slate-50 text-slate-600" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity (kg)</Label>
              <Input
                id="quantity"
                type="number"
                min={batch.minOrderKg}
                max={maxKg}
                step={1}
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                Minimum {formatKg(batch.minOrderKg)} · {formatKg(batch.availableKg)} available
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="district">Delivery district</Label>
              <Select
                id="district"
                value={district}
                onChange={(event) => setDistrict(event.target.value)}
                required
              >
                <option value="" disabled>Select district</option>
                {BANGLADESH_DISTRICTS.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Delivery address</Label>
              <Input
                id="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Village, road, post code"
                maxLength={500}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone number</Label>
              <Input
                id="phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="01XXXXXXXXX"
                maxLength={30}
                required
              />
            </div>

            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">
                  {formatKg(Number.isFinite(amount) ? amount : 0)} × {formatMoney(batch.pricePerKg)}
                </span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="mt-1 flex justify-between text-slate-600">
                <span>Delivery charge</span>
                <span>{formatMoney(deliveryCharge)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-semibold">
                <span>Total payable</span>
                <span className={cn("text-green-700")}>{formatMoney(total)}</span>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? "Opening secure payment…" : "Pay with SSLCommerz"}
            </Button>
            <p className="text-center text-xs text-slate-500">
              Stock is reserved only after a validated payment.
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
