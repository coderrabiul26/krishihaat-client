"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";
import type { Batch, Crop } from "@/types/domain";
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

function toDateInput(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  // Use UTC date part because API stores date-only as UTC midnight.
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function statusVariant(status: string): "green" | "blue" | "slate" | "red" | "amber" {
  switch (status) {
    case "open":
      return "green";
    case "dispatched":
      return "blue";
    case "delivered":
      return "slate";
    case "cancelled":
      return "red";
    default:
      return "amber";
  }
}

export default function MyBatchesPage() {
  return (
    <DashboardShell
      allowedRoles={["operator"]}
      title="My Batches"
      description="Manage your harvest batches, update details, and move batches through allowed status changes."
    >
      {(user) => <MyBatchesManager user={user} />}
    </DashboardShell>
  );
}

function MyBatchesManager({ user }: { user: AppUser }) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [form, setForm] = useState<BatchForm | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Batch | null>(null);
  const [statusTarget, setStatusTarget] = useState<{ batch: Batch; next: "dispatched" | "delivered" | "cancelled" } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [batchesRes, cropsRes] = await Promise.all([
        apiFetch<Batch[]>("/batches/my"),
        apiFetch<Crop[]>("/crops?active=true"),
      ]);
      setBatches(batchesRes.data ?? []);
      setCrops(cropsRes.data ?? []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load batches.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openEdit = (batch: Batch) => {
    setEditing(batch);
    setForm({
      cropId: batch.cropId,
      title: batch.title,
      description: batch.description,
      image: batch.image,
      district: batch.district,
      harvestDate: toDateInput(batch.harvestDate),
      totalKg: String(batch.totalKg),
      pricePerKg: String(batch.pricePerKg),
      minOrderKg: String(batch.minOrderKg),
      deliveryCharge: String(batch.deliveryCharge),
    });
  };

  const setField = (key: keyof BatchForm, value: string) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !form) return;
    if (!user.isVerified) {
      toast.error("Your operator account must be verified before changing batches.");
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

    if (!Number.isInteger(payload.minOrderKg) || payload.minOrderKg <= 0) return toast.error("Minimum order must be a whole number greater than 0.");
    if (payload.totalKg <= 0 || payload.pricePerKg <= 0) return toast.error("Total kg and price per kg must be greater than 0.");
    if (payload.deliveryCharge < 0) return toast.error("Delivery charge cannot be negative.");
    if (payload.minOrderKg > payload.totalKg) return toast.error("Minimum order cannot be greater than total kg.");

    setSaving(true);
    try {
      const res = await apiFetch<Batch>(`/batches/${editing.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      const updated = res.data;
      if (updated) setBatches((prev) => prev.map((b) => (b.id === editing.id ? updated : b)));
      toast.success("Batch updated.");
      setEditing(null);
      setForm(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update batch.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/batches/${deleteTarget.id}`, { method: "DELETE" });
      setBatches((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      toast.success("Batch deleted.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete batch.");
    } finally {
      setDeleteTarget(null);
    }
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) return;
    if (!user.isVerified) {
      toast.error("Your operator account must be verified before changing batch status.");
      setStatusTarget(null);
      return;
    }
    try {
      const res = await apiFetch<Batch>(`/batches/${statusTarget.batch.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusTarget.next }),
      });
      const updated = res.data;
      if (updated) setBatches((prev) => prev.map((b) => (b.id === statusTarget.batch.id ? updated : b)));
      toast.success(
        statusTarget.next === "dispatched"
          ? "Batch marked as dispatched."
          : statusTarget.next === "delivered"
            ? "Batch marked as delivered."
            : "Batch cancelled.",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update batch status.");
    } finally {
      setStatusTarget(null);
    }
  };

  const cropOptions = (currentCropId?: string) => {
    const options = [...crops];
    if (currentCropId && !options.some((c) => c.id === currentCropId)) {
      // Keep the current crop selectable during edit even if it became inactive.
      const current = batches.find((b) => b.cropId === currentCropId);
      if (current) {
        options.unshift({
          id: current.cropId,
          name: current.cropName,
          category: current.category,
          image: "",
          season: "",
          description: "",
          isActive: false,
        });
      }
    }
    return options;
  };

  return (
    <div className="space-y-4">
      {!user.isVerified && (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Your account is waiting for admin verification. You can view your batches, but creating or changing batches is blocked until verification.
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-sm text-slate-600">Loading your batches...</div>
          ) : batches.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-medium text-slate-900">No batches yet.</p>
              <p className="mt-1 text-sm text-slate-600">Create your first harvest batch to start receiving pre-orders.</p>
            </div>
          ) : (
            <>
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Batch</TableHead>
                      <TableHead>Harvest</TableHead>
                      <TableHead>Sold / Total</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {batches.map((batch) => {
                      const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
                      return (
                        <TableRow key={batch.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={batch.image} alt={batch.title} className="h-12 w-12 rounded-md border border-slate-200 object-cover" />
                              <div>
                                <p className="font-medium text-slate-900">{batch.title}</p>
                                <p className="text-xs text-slate-500">{batch.cropName} • {batch.district}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{formatDate(batch.harvestDate)}</TableCell>
                          <TableCell>{formatKg(soldKg)} / {formatKg(batch.totalKg)}</TableCell>
                          <TableCell>{formatMoney(batch.pricePerKg)}/kg</TableCell>
                          <TableCell>
                            <Badge variant={statusVariant(batch.status)}>{batch.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap justify-end gap-2">
                              {batch.status === "open" && (
                                <>
                                  <Button size="sm" variant="outline" onClick={() => openEdit(batch)} disabled={!user.isVerified}>Edit</Button>
                                  <Button size="sm" variant="outline" onClick={() => setStatusTarget({ batch, next: "dispatched" })} disabled={!user.isVerified}>Mark Dispatched</Button>
                                  <Button size="sm" variant="danger" onClick={() => setStatusTarget({ batch, next: "cancelled" })} disabled={!user.isVerified}>Cancel Batch</Button>
                                </>
                              )}
                              {batch.status === "dispatched" && (
                                <Button size="sm" variant="outline" onClick={() => setStatusTarget({ batch, next: "delivered" })} disabled={!user.isVerified}>Mark Delivered</Button>
                              )}
                              <Button asChild size="sm" variant="outline">
                                <Link href={`/dashboard/operator/my-batches/${batch.id}`}>View Orders</Link>
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => setDeleteTarget(batch)}>Delete</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-4 p-4 lg:hidden">
                {batches.map((batch) => {
                  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
                  return (
                    <div key={batch.id} className="rounded-lg border border-slate-200 bg-white p-4">
                      <div className="flex items-start gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={batch.image} alt={batch.title} className="h-16 w-16 shrink-0 rounded-md border border-slate-200 object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-medium text-slate-900">{batch.title}</p>
                              <p className="text-xs text-slate-500">{batch.cropName} • {batch.district}</p>
                            </div>
                            <Badge variant={statusVariant(batch.status)}>{batch.status}</Badge>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-slate-500">Harvest</p>
                          <p className="font-medium text-slate-900">{formatDate(batch.harvestDate)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Sold / Total</p>
                          <p className="font-medium text-slate-900">{formatKg(soldKg)} / {formatKg(batch.totalKg)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Price</p>
                          <p className="font-medium text-slate-900">{formatMoney(batch.pricePerKg)}/kg</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Available</p>
                          <p className="font-medium text-slate-900">{formatKg(batch.availableKg)}</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {batch.status === "open" && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => openEdit(batch)} disabled={!user.isVerified}>Edit</Button>
                            <Button size="sm" variant="outline" onClick={() => setStatusTarget({ batch, next: "dispatched" })} disabled={!user.isVerified}>Mark Dispatched</Button>
                            <Button size="sm" variant="danger" onClick={() => setStatusTarget({ batch, next: "cancelled" })} disabled={!user.isVerified}>Cancel Batch</Button>
                          </>
                        )}
                        {batch.status === "dispatched" && (
                          <Button size="sm" variant="outline" onClick={() => setStatusTarget({ batch, next: "delivered" })} disabled={!user.isVerified}>Mark Delivered</Button>
                        )}
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/operator/my-batches/${batch.id}`}>View Orders</Link>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setDeleteTarget(batch)}>Delete</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(open) => { if (!open) { setEditing(null); setForm(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Batch</DialogTitle>
            <DialogDescription>
              Open batches can be edited. Total kg cannot be set lower than the quantity already sold.
            </DialogDescription>
          </DialogHeader>
          {editing && form && (
            <form onSubmit={submitEdit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="edit-crop">Crop</Label>
                  <Select id="edit-crop" value={form.cropId} onChange={(e) => setField("cropId", e.target.value)} required>
                    {cropOptions(form.cropId).map((crop) => (
                      <option key={crop.id} value={crop.id}>
                        {crop.name} {crop.isActive ? "" : "(inactive/current)"}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit-district">District</Label>
                  <Select id="edit-district" value={form.district} onChange={(e) => setField("district", e.target.value)} required>
                    {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-title">Title</Label>
                <Input id="edit-title" value={form.title} onChange={(e) => setField("title", e.target.value)} required maxLength={200} />
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea id="edit-description" value={form.description} onChange={(e) => setField("description", e.target.value)} required maxLength={4000} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="edit-image">Image URL</Label>
                  <Input id="edit-image" type="url" value={form.image} onChange={(e) => setField("image", e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="edit-harvestDate">Harvest date</Label>
                  <Input id="edit-harvestDate" type="date" value={form.harvestDate} onChange={(e) => setField("harvestDate", e.target.value)} required />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label htmlFor="edit-totalKg">Total kg</Label>
                  <Input id="edit-totalKg" type="number" min="1" step="0.01" value={form.totalKg} onChange={(e) => setField("totalKg", e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="edit-pricePerKg">Price per kg</Label>
                  <Input id="edit-pricePerKg" type="number" min="1" step="0.01" value={form.pricePerKg} onChange={(e) => setField("pricePerKg", e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="edit-minOrderKg">Min order (kg)</Label>
                  <Input id="edit-minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={(e) => setField("minOrderKg", e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="edit-deliveryCharge">Delivery charge</Label>
                  <Input id="edit-deliveryCharge" type="number" min="0" step="0.01" value={form.deliveryCharge} onChange={(e) => setField("deliveryCharge", e.target.value)} required />
                </div>
              </div>
              <p className="text-xs text-slate-500">Already sold: {formatKg(Math.max(0, editing.totalKg - editing.availableKg))}. New total kg must not be below this amount.</p>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setEditing(null); setForm(null); }}>Cancel</Button>
                <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete batch?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <span className="font-medium">{deleteTarget?.title}</span>. Batches with confirmed orders cannot be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!statusTarget} onOpenChange={(open) => !open && setStatusTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {statusTarget?.next === "cancelled"
                ? "Cancel this batch?"
                : statusTarget?.next === "dispatched"
                  ? "Mark batch as dispatched?"
                  : "Mark batch as delivered?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusTarget?.next === "cancelled" ? (
                <>
                  This will cancel <span className="font-medium">{statusTarget.batch.title}</span>. Confirmed paid orders for this batch will become <span className="font-medium">Refund Pending</span>. This action cannot be undone.
                </>
              ) : statusTarget?.next === "dispatched" ? (
                <>Confirmed orders for <span className="font-medium">{statusTarget.batch.title}</span> will move to dispatched.</>
              ) : (
                <>Dispatched orders for <span className="font-medium">{statusTarget?.batch.title}</span> will move to delivered.</>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void confirmStatusChange()}
              className={statusTarget?.next === "cancelled" ? "bg-red-600 hover:bg-red-700" : undefined}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
