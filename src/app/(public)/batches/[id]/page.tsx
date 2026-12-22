import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Package, Truck, User } from "lucide-react";
import { PreOrderForm } from "@/components/orders/pre-order-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { publicFetch } from "@/lib/public-api";
import { formatDate, formatKg, formatMoney, isBangladeshDatePassed } from "@/lib/utils";
import type { Batch } from "@/types/domain";

async function getBatch(id: string): Promise<Batch | null> {
  try {
    const res = await publicFetch<Batch>(`/batches/${id}`);
    return res.data ?? null;
  } catch {
    return null;
  }
}

export default async function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const batch = await getBatch(id);
  if (!batch) notFound();

  const soldOut = batch.status === "open" && batch.availableKg <= 0;
  const harvestPassed = isBangladeshDatePassed(batch.harvestDate);
  const statusVariant =
    batch.status === "open" ? "green" : batch.status === "cancelled" ? "red" : batch.status === "dispatched" ? "blue" : "slate";

  return (
    <div className="bg-stone-50">
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link href="/batches" className="text-sm font-medium text-green-800 hover:text-green-900">
          ← Back to batches
        </Link>

        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={batch.image}
              alt={batch.title}
              className="aspect-[4/3] w-full rounded-2xl border border-slate-200 object-cover bg-white"
            />
          </div>

          <div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="green">{batch.category}</Badge>
              <Badge variant={statusVariant}>{batch.status}</Badge>
              {soldOut && <Badge variant="red">Sold Out</Badge>}
              {harvestPassed && batch.status === "open" && !soldOut && (
                <Badge variant="amber">Harvest date passed</Badge>
              )}
            </div>
            <p className="mt-4 text-sm font-medium uppercase tracking-wide text-green-800">{batch.cropName}</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">{batch.title}</h1>
            <p className="mt-4 text-slate-700">{batch.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-white border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Price per kg</p>
                <p className="mt-1 text-2xl font-semibold text-green-900">{formatMoney(batch.pricePerKg)}</p>
              </div>
              <div className="rounded-lg bg-white border border-slate-200 p-4">
                <p className="text-sm text-slate-500">Available / Total</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {formatKg(batch.availableKg)} <span className="text-base font-normal text-slate-500">/ {formatKg(batch.totalKg)}</span>
                </p>
              </div>
            </div>

            <Card className="mt-6">
              <CardContent className="grid gap-4 p-5 sm:grid-cols-2 text-sm">
                <p className="flex items-center gap-2 text-slate-700"><MapPin className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">District:</span> {batch.district}</span></p>
                <p className="flex items-center gap-2 text-slate-700"><Calendar className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">Harvest date:</span> {formatDate(batch.harvestDate)}</span></p>
                <p className="flex items-center gap-2 text-slate-700"><Package className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">Minimum order:</span> {formatKg(batch.minOrderKg)}</span></p>
                <p className="flex items-center gap-2 text-slate-700"><Truck className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">Delivery charge:</span> {formatMoney(batch.deliveryCharge)}</span></p>
                <p className="flex items-center gap-2 text-slate-700"><User className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">Farm:</span> {batch.farmName}</span></p>
                <p className="flex items-center gap-2 text-slate-700"><User className="h-4 w-4 text-green-700" /><span><span className="text-slate-500">Operator:</span> {batch.operatorName}</span></p>
              </CardContent>
            </Card>

            <div className="mt-6">
              <PreOrderForm batch={batch} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
