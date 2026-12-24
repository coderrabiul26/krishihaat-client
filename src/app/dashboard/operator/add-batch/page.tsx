"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import type { Crop } from "@/types/domain";
import type { AppUser } from "@/types";

type BatchForm = {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: string;
  pricePerKg: string;
  minOrderKg: string;
  deliveryCharge: string;
};

const initial: BatchForm = {
  cropId: "",
  title: "",
  description: "",
  image: "",
  district: "",
  harvestDate: "",
  totalKg: "",
  pricePerKg: "",
  minOrderKg: "1",
  deliveryCharge: "0",
};

function tomorrowInBangladesh(): string {
  // Approximate client-side min; server enforces Bangladesh local date strictly.
  const now = new Date();
  const bdNow = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
  bdNow.setDate(bdNow.getDate() + 1);
  const y = bdNow.getFullYear();
  const m = String(bdNow.getMonth() + 1).padStart(2, "0");
  const d = String(bdNow.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function AddBatchPage() {
  return (
    <DashboardShell
      allowedRoles={["operator"]}
      title="Add Harvest Batch"
      description="List an upcoming harvest for pre-order. Only verified operators can create batches."
    >
      {(user) => <AddBatchForm user={user} />}
    </DashboardShell>
  );
}

function AddBatchForm({ user }: { user: AppUser }) {
  const router = useRouter();
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loadingCrops, setLoadingCrops] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<BatchForm>(initial);
  const minDate = useMemo(() => tomorrowInBangladesh(), []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Crop[]>("/crops?active=true");
        if (mounted) setCrops(res.data ?? []);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load crops.");
      } finally {
        if (mounted) setLoadingCrops(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const set = (key: keyof BatchForm, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.isVerified) {
      toast.error("Your operator account must be verified by an admin before creating batches.");
      return;
    }

    const payload = {
      cropId: form.cropId,
      title: form.title.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      district: form.district,
      harvestDate: form.harvestDate,
      totalKg: Number(form.totalKg),
      pricePerKg: Number(form.pricePerKg),
      minOrderKg: Number(form.minOrderKg),
      deliveryCharge: Number(form.deliveryCharge),
    };

    if (!payload.cropId) return toast.error("Please select a crop.");
    if (!payload.district) return toast.error("Please select a district.");
    if (!Number.isFinite(payload.totalKg) || payload.totalKg <= 0) return toast.error("Total kg must be greater than 0.");
    if (!Number.isFinite(payload.pricePerKg) || payload.pricePerKg <= 0) return toast.error("Price per kg must be greater than 0.");
    if (!Number.isInteger(payload.minOrderKg) || payload.minOrderKg <= 0) return toast.error("Minimum order must be a whole number greater than 0.");
    if (!Number.isFinite(payload.deliveryCharge) || payload.deliveryCharge < 0) return toast.error("Delivery charge cannot be negative.");
    if (payload.minOrderKg > payload.totalKg) return toast.error("Minimum order cannot be greater than total kg.");

    setSaving(true);
    try {
      await apiFetch("/batches", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success("Batch created successfully.");
      router.push("/dashboard/operator/my-batches");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create batch.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {!user.isVerified && (
        <div className="rounded-xl border border-harvest-200 bg-harvest-50 px-4 py-3 text-sm font-medium text-harvest-900">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </div>
      )}

      <Card>
        <CardContent className="p-6">
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cropId">Crop (active only)</Label>
                <Select id="cropId" value={form.cropId} onChange={(e) => set("cropId", e.target.value)} disabled={!user.isVerified || loadingCrops} required>
                  <option value="">{loadingCrops ? "Loading crops..." : "Select a crop"}</option>
                  {crops.map((crop) => (
                    <option key={crop.id} value={crop.id}>
                      {crop.name} ({crop.category})
                    </option>
                  ))}
                </Select>
                {!loadingCrops && crops.length === 0 && (
                  <p className="mt-1 text-xs text-harvest-700">No active crops are available. An admin must add/activate a crop first.</p>
                )}
              </div>
              <div>
                <Label htmlFor="district">District</Label>
                <Select id="district" value={form.district} onChange={(e) => set("district", e.target.value)} disabled={!user.isVerified} required>
                  <option value="">Select district</option>
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="title">Batch title</Label>
              <Input id="title" value={form.title} onChange={(e) => set("title", e.target.value)} disabled={!user.isVerified} required maxLength={200} placeholder="e.g. Rajshahi Himsagar Mango, early harvest" />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={(e) => set("description", e.target.value)} disabled={!user.isVerified} required maxLength={4000} placeholder="Farm, quality, packing, and harvest details" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="image">Batch image URL</Label>
                <Input id="image" type="url" value={form.image} onChange={(e) => set("image", e.target.value)} disabled={!user.isVerified} required placeholder="https://..." />
              </div>
              <div>
                <Label htmlFor="harvestDate">Harvest date</Label>
                <Input id="harvestDate" type="date" min={minDate} value={form.harvestDate} onChange={(e) => set("harvestDate", e.target.value)} disabled={!user.isVerified} required />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label htmlFor="totalKg">Total kg</Label>
                <Input id="totalKg" type="number" min="1" step="0.01" value={form.totalKg} onChange={(e) => set("totalKg", e.target.value)} disabled={!user.isVerified} required />
              </div>
              <div>
                <Label htmlFor="pricePerKg">Price per kg (BDT)</Label>
                <Input id="pricePerKg" type="number" min="1" step="0.01" value={form.pricePerKg} onChange={(e) => set("pricePerKg", e.target.value)} disabled={!user.isVerified} required />
              </div>
              <div>
                <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
                <Input id="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={(e) => set("minOrderKg", e.target.value)} disabled={!user.isVerified} required />
              </div>
              <div>
                <Label htmlFor="deliveryCharge">Delivery charge (BDT)</Label>
                <Input id="deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={(e) => set("deliveryCharge", e.target.value)} disabled={!user.isVerified} required />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Operator name (read-only)</Label>
                <Input value={user.name || ""} readOnly className="bg-soft-green/50 text-muted" />
              </div>
              <div>
                <Label>Operator email (read-only)</Label>
                <Input value={user.email} readOnly className="bg-soft-green/50 text-muted" />
              </div>
              <div>
                <Label>Farm / group name (read-only)</Label>
                <Input value={user.farmName || ""} readOnly className="bg-soft-green/50 text-muted" />
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={!user.isVerified || saving || loadingCrops}>
                {saving ? "Creating..." : "Create Batch"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push("/dashboard/operator/my-batches")}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
