"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BatchOrdersData } from "@/components/orders/batch-orders-data";
import { apiFetch } from "@/lib/api";
import type { Batch } from "@/types/domain";

function BatchOrdersSelector() {
  const searchParams = useSearchParams();
  const requestedBatchId = searchParams.get("batchId") || "";
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Batch[]>("/batches/my");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load your batches");
        const list = res.data ?? [];
        setBatches(list);
        if (list.length) {
          const matched = requestedBatchId && list.some((b) => b.id === requestedBatchId);
          setSelected(matched ? requestedBatchId : list[0].id);
        }
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load your batches");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [requestedBatchId]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!batches) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your batches…
      </p>
    );
  }
  if (!batches.length) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
        <p className="font-medium text-slate-800">No batches yet</p>
        <p className="mt-1 text-sm text-slate-600">Create a batch before reviewing pre-orders.</p>
      </div>
    );
  }

  const selectedBatch = batches.find((batch) => batch.id === selected);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="batch" className="text-sm font-medium text-slate-700">
          Select batch
        </label>
        <select
          id="batch"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm"
        >
          {batches.map((batch) => (
            <option key={batch.id} value={batch.id}>
              {batch.title}
            </option>
          ))}
        </select>
      </div>
      {selectedBatch && (
        <BatchOrdersData batchId={selectedBatch.id} availableKg={selectedBatch.availableKg} />
      )}
    </div>
  );
}

export default function OperatorOrdersPage() {
  return (
    <DashboardShell
      title="Batch Orders"
      description="Pre-orders placed for the batches you manage."
      allowedRoles={["operator"]}
    >
      {() => (
        <Suspense
          fallback={
            <p className="flex items-center gap-2 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading your batches…
            </p>
          }
        >
          <BatchOrdersSelector />
        </Suspense>
      )}
    </DashboardShell>
  );
}
