"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShoppingBasket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import { formatKg, formatMoney, isBangladeshDatePassed } from "@/lib/utils";
import type { AppUser } from "@/types";
import type { Batch, CreateOrderResult } from "@/types/domain";

type Props = { batch: Batch };

export function PreOrderForm({ batch }: Props) {
  const router = useRouter();
  const maxKg = Math.max(0, Math.min(batch.availableKg, 100000));
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<AppUser | null>(null);
  const [showForm, setShowForm] = useState(false);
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
  const soldOut = batch.status === "open" && batch.availableKg <= 0;
  const unavailableReason = harvestPassed
    ? "Pre-orders are closed because the harvest date has passed."
    : batch.status !== "open"
      ? `This batch is not accepting pre-orders (status: ${batch.status}).`
      : soldOut
        ? "This batch is sold out."
        : null;
  const closed = unavailableReason !== null;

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
    <Card className="border-line/80">
      <CardHeader className="border-b border-line/70 pb-4">
        <CardTitle className="flex items-center gap-2">
          <ShoppingBasket className="h-5 w-5 text-forest-700" />
          Pre-order this harvest
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-5">
        {closed ? (
          <div className="space-y-3">
            <Button type="button" className="w-full" disabled>
              Pre-Order Now
            </Button>
            <p className="text-sm text-muted">{unavailableReason}</p>
          </div>
        ) : authLoading ? (
          <Button type="button" className="w-full" disabled>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Pre-Order Now
          </Button>
        ) : !user ? (
          <Button asChild className="w-full">
            <Link href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`}>
              Pre-Order Now
            </Link>
          </Button>
        ) : user.role !== "user" ? (
          <div className="space-y-3">
            <Button type="button" className="w-full" disabled>
              Pre-Order Now
            </Button>
            <p className="text-sm text-harvest-800">Only buyers can place orders.</p>
          </div>
        ) : !showForm ? (
          <Button type="button" className="w-full" onClick={() => setShowForm(true)}>
            Pre-Order Now
          </Button>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="buyerName">Buyer name</Label>
                <Input id="buyerName" value={user.name || ""} readOnly className="bg-soft-green/50 text-muted" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="buyerEmail">Buyer email</Label>
                <Input id="buyerEmail" value={user.email} readOnly className="bg-soft-green/50 text-muted" />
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
              <p className="text-xs text-muted">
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

            <div className="rounded-xl border border-line/80 bg-soft-green/50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">
                  {formatKg(Number.isFinite(amount) ? amount : 0)} × {formatMoney(batch.pricePerKg)}
                </span>
                <span className="font-medium text-ink">{formatMoney(subtotal)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-muted">
                <span>Delivery charge</span>
                <span className="font-medium text-ink">{formatMoney(deliveryCharge)}</span>
              </div>
              <div className="mt-2.5 flex justify-between border-t border-line pt-2.5 font-semibold text-forest-950">
                <span>Total payable</span>
                <span className="text-forest-800">{formatMoney(total)}</span>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitting ? "Opening secure payment..." : "Pay with Stripe"}
            </Button>
            <p className="text-center text-xs text-muted">
              Stock is reserved only after a verified Stripe payment.
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
