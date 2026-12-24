"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { BatchOrdersData } from "@/components/orders/batch-orders-data";
import { apiFetch } from "@/lib/api";
import type { Batch } from "@/types/domain";

function BatchOrdersForId({ id }: { id: string }) {
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiFetch<Batch[]>("/batches/my");
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load your batches");
        const found = (res.data ?? []).find((item) => item.id === id) ?? null;
        setBatch(found);
        if (!found) setError("This batch was not found in your account.");
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load this batch");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (loading || !batch) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading batch orders…
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="font-display text-lg font-semibold text-forest-950">{batch.title}</p>
        <p className="mt-1 text-sm text-muted">{batch.cropName} · {batch.district}</p>
      </div>
      <BatchOrdersData batchId={batch.id} availableKg={batch.availableKg} />
    </div>
  );
}

export default function BatchOrdersDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  return (
    <DashboardShell
      title="Batch Orders"
      description="Buyers who pre-ordered this batch."
      allowedRoles={["operator"]}
    >
      {() => (id ? <BatchOrdersForId id={id} /> : <p className="text-sm text-red-700">Invalid batch id.</p>)}
    </DashboardShell>
  );
}
