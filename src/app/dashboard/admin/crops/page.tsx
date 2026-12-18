"use client";

import { useEffect, useState } from "react";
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
import { CROP_CATEGORIES } from "@/lib/constants/domain";
import type { Crop } from "@/types/domain";

type CropForm = {
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
};

const emptyForm: CropForm = {
  name: "",
  category: "Fruit",
  image: "",
  season: "",
  description: "",
  isActive: true,
};

export default function AdminCropsPage() {
  return (
    <DashboardShell
      allowedRoles={["admin"]}
      title="Manage Crops"
      description="Create and maintain the master crop list used by operator harvest batches."
    >
      {() => <CropsManager />}
    </DashboardShell>
  );
}

function CropsManager() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Crop | null>(null);
  const [form, setForm] = useState<CropForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Crop | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Crop[]>("/crops");
      setCrops(res.data ?? []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load crops.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (crop: Crop) => {
    setEditing(crop);
    setForm({
      name: crop.name,
      category: crop.category,
      image: crop.image,
      season: crop.season,
      description: crop.description,
      isActive: crop.isActive,
    });
    setFormOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        const res = await apiFetch<Crop>(`/crops/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        const updated = res.data;
        setCrops((prev) => prev.map((c) => (c.id === editing.id && updated ? updated : c)));
        toast.success("Crop updated.");
      } else {
        const res = await apiFetch<Crop>("/crops", {
          method: "POST",
          body: JSON.stringify(form),
        });
        if (res.data) setCrops((prev) => [...prev, res.data as Crop].sort((a, b) => a.name.localeCompare(b.name)));
        toast.success("Crop created.");
      }
      setFormOpen(false);
      setEditing(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save crop.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (crop: Crop) => {
    try {
      const res = await apiFetch<Crop>(`/crops/${crop.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      const updated = res.data;
      if (updated) setCrops((prev) => prev.map((c) => (c.id === crop.id ? updated : c)));
      toast.success(updated?.isActive ? "Crop activated." : "Crop deactivated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update crop status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/crops/${deleteTarget.id}`, { method: "DELETE" });
      setCrops((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success("Crop deleted.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete crop.");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{crops.length} crop{crops.length === 1 ? "" : "s"}</p>
        <Button onClick={openCreate}>Add Crop</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 text-sm text-slate-600">Loading crops...</div>
          ) : crops.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-medium text-slate-900">No crops yet.</p>
              <p className="mt-1 text-sm text-slate-600">Add the first crop so verified operators can create harvest batches.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Crop</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Season</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {crops.map((crop) => (
                  <TableRow key={crop.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={crop.image} alt={crop.name} className="h-10 w-10 rounded-md object-cover border border-slate-200" />
                        <div>
                          <p className="font-medium text-slate-900">{crop.name}</p>
                          <p className="max-w-[280px] truncate text-xs text-slate-500">{crop.description}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{crop.category}</TableCell>
                    <TableCell>{crop.season}</TableCell>
                    <TableCell>
                      <Badge variant={crop.isActive ? "green" : "slate"}>{crop.isActive ? "Active" : "Inactive"}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(crop)}>Edit</Button>
                        <Button size="sm" variant="outline" onClick={() => void toggleActive(crop)}>
                          {crop.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => setDeleteTarget(crop)}>Delete</Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Crop" : "Add Crop"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update crop details. Inactive crops cannot be used for new batches." : "Create a master crop that verified operators can select when listing a batch."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={100} />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select id="category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CROP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="image">Image URL</Label>
              <Input id="image" type="url" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} required placeholder="https://..." />
            </div>
            <div>
              <Label htmlFor="season">Season</Label>
              <Input id="season" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })} required placeholder="e.g. May to July" />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required maxLength={2000} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Active (available for new batches)
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save Changes" : "Create Crop"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete crop?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <span className="font-medium">{deleteTarget?.name}</span>. If the crop is used by any batch, deletion will be blocked and you should deactivate it instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDelete()} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
