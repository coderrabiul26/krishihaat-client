"use client";

import { useEffect, useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { formatDateTime, formatMoney, gatewayStatusVariant } from "@/lib/utils";
import type { AdminTransactionsResult } from "@/types/dashboard";

const STATUS_FILTERS = [
  { value: "", label: "All statuses" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export function AdminTransactionsData() {
  const [result, setResult] = useState<AdminTransactionsResult | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setResult(null);
    setError(null);
    (async () => {
      try {
        const query = status ? `?status=${encodeURIComponent(status)}` : "";
        const res = await apiFetch<AdminTransactionsResult>(`/admin/payments${query}`);
        if (!mounted) return;
        if (!res.success) throw new Error(res.message || "Could not load transactions");
        setResult(res.data ?? { transactions: [], totalValidRevenue: 0 });
      } catch (e) {
        if (mounted) setError(e instanceof Error ? e.message : "Could not load transactions");
      }
    })();
    return () => {
      mounted = false;
    };
  }, [status]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!result) {
    return (
      <p className="flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading transactions…
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-green-200 bg-green-50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-green-800">Total valid revenue</p>
        <p className="mt-1 text-2xl font-semibold text-green-900">{formatMoney(result.totalValidRevenue)}</p>
        <p className="mt-1 text-xs text-green-800">Sums every VALID payment record, regardless of the status filter below.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="payment-status-filter" className="text-sm font-medium text-slate-700">
          Filter by status
        </label>
        <Select
          id="payment-status-filter"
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
        <p className="text-sm text-slate-500">{result.transactions.length} record{result.transactions.length === 1 ? "" : "s"}</p>
      </div>

      {!result.transactions.length ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <CreditCard className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-medium text-slate-800">No transactions found</p>
          <p className="mt-1 text-sm text-slate-600">Try another status filter.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Operator</TableHead>
                <TableHead>Crop</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">{transaction.tranId}</TableCell>
                  <TableCell>
                    <p>{transaction.buyerName || "—"}</p>
                    <p className="text-xs text-slate-500">{transaction.buyerEmail}</p>
                  </TableCell>
                  <TableCell>
                    <p>{transaction.farmName || "—"}</p>
                    <p className="text-xs text-slate-500">{transaction.operatorEmail}</p>
                  </TableCell>
                  <TableCell>{transaction.cropName}</TableCell>
                  <TableCell className="font-medium">{formatMoney(transaction.amount)}</TableCell>
                  <TableCell>{transaction.cardType || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={gatewayStatusVariant(transaction.status)}>{transaction.status}</Badge>
                  </TableCell>
                  <TableCell>{formatDateTime(transaction.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
