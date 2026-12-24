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
  const availablePercent = batch.totalKg > 0
    ? Math.min(100, Math.max(0, Math.round((batch.availableKg / batch.totalKg) * 100)))
    : 0;

  return (
    <div className="bg-canvas">
      <main className="mx-auto max-w-6xl px-4 py-10">
        <Link href="/batches" className="text-sm font-medium text-forest-800 hover:text-forest-950">
          ← Back to batches
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={batch.image}
              alt={batch.title}
              className="aspect-[4/3] w-full rounded-2xl border border-line bg-surface object-cover shadow-card"
            />
            <Card className="border-line/80">
              <CardContent className="p-5">
                <div className="flex items-center justify-between text-sm">
                  <p className="font-semibold text-forest-900">Availability</p>
                  <p className="text-muted">{formatKg(batch.availableKg)} of {formatKg(batch.totalKg)} left</p>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-forest-100">
                  <div
                    className="h-full rounded-full bg-forest-600 transition-all"
                    style={{ width: `${availablePercent}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-muted">{availablePercent}% of this harvest is still open for pre-order.</p>
              </CardContent>
            </Card>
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
            <p className="eyebrow mt-4">{batch.cropName}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-forest-950 sm:text-4xl">{batch.title}</h1>
            <p className="mt-4 leading-7 text-muted">{batch.description}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-line/80 bg-soft-green/50 p-4">
                <p className="text-sm text-muted">Price per kg</p>
                <p className="mt-1 font-display text-2xl font-semibold text-forest-800">{formatMoney(batch.pricePerKg)}</p>
              </div>
              <div className="rounded-xl border border-line/80 bg-surface p-4">
                <p className="text-sm text-muted">Available / Total</p>
                <p className="mt-1 font-display text-2xl font-semibold text-forest-950">
                  {formatKg(batch.availableKg)} <span className="text-base font-normal text-muted">/ {formatKg(batch.totalKg)}</span>
                </p>
              </div>
            </div>

            <Card className="mt-6 border-line/80">
              <CardContent className="grid gap-4 p-5 text-sm sm:grid-cols-2">
                <p className="flex items-center gap-2 text-ink"><MapPin className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">District:</span> {batch.district}</span></p>
                <p className="flex items-center gap-2 text-ink"><Calendar className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">Harvest date:</span> {formatDate(batch.harvestDate)}</span></p>
                <p className="flex items-center gap-2 text-ink"><Package className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">Minimum order:</span> {formatKg(batch.minOrderKg)}</span></p>
                <p className="flex items-center gap-2 text-ink"><Truck className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">Delivery charge:</span> {formatMoney(batch.deliveryCharge)}</span></p>
                <p className="flex items-center gap-2 text-ink"><User className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">Farm:</span> {batch.farmName}</span></p>
                <p className="flex items-center gap-2 text-ink"><User className="h-4 w-4 shrink-0 text-forest-700" /><span><span className="text-muted">Operator:</span> {batch.operatorName}</span></p>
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
