"use client";

import { useEffect, useState } from "react";
import { Loader2, PackageOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";
import type { Batch } from "@/types/domain";

const STATUS_FILTERS = [
  { value: "", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const STATUS_VARIANT = {
  open: "green",
  dispatched: "blue",
  delivered: "green",
  cancelled: "red",
} as const;

export function AdminBatchesData() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setBatches(null);
    setError(null);
    (async () => {
      try {
        const query = status ? `?status=${encodeURIComponent(status)}` : "";
        const res = await apiFetch<Batch[]>(`/admin/batches${query}`);
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load batches");
        setBatches(res.data ?? []);
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load batches");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [status]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!batches) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading batches…
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="batch-status-filter" className="text-sm font-medium text-forest-900">
          Filter by status
        </label>
        <Select
          id="batch-status-filter"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-48"
        >
          {STATUS_FILTERS.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </Select>
        <p className="text-sm text-muted">{batches.length} batch{batches.length === 1 ? "" : "es"}</p>
      </div>

      {!batches.length ? (
        <div className="rounded-2xl border border-dashed border-line bg-soft-green/40 p-10 text-center">
          <PackageOpen className="mx-auto h-8 w-8 text-forest-400" />
          <p className="mt-3 font-display font-semibold text-forest-950">No batches found</p>
          <p className="mt-1 text-sm text-muted">Try another status filter.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Harvest</TableHead>
                <TableHead>Sold / Total</TableHead>
                <TableHead>Price / kg</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches.map((batch) => (
                <TableRow key={batch.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {/* Batch images are arbitrary URLs stored by the operator. */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={batch.image} alt="" className="h-10 w-10 rounded-lg border border-line object-cover" />
                      <div className="max-w-xs">
                        <p className="font-medium text-forest-950">{batch.title}</p>
                        <p className="text-xs text-muted">{batch.district}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{batch.cropName}</TableCell>
                  <TableCell>
                    <p>{batch.farmName || batch.operatorName || "—"}</p>
                    <p className="text-xs text-muted">{batch.operatorEmail}</p>
                  </TableCell>
                  <TableCell>{formatDate(batch.harvestDate)}</TableCell>
                  <TableCell>{formatKg(batch.totalKg - batch.availableKg)} / {formatKg(batch.totalKg)}</TableCell>
                  <TableCell>{formatMoney(batch.pricePerKg)}</TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANT[batch.status as keyof typeof STATUS_VARIANT] ?? "slate"}>
                      {batch.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
