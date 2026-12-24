import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";
import type { Batch } from "@/types/domain";

export function BatchCard({ batch }: { batch: Batch }) {
  const soldOut = batch.status !== "open" || batch.availableKg <= 0;
  return (
    <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:border-forest-300 hover:shadow-card-hover">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={batch.image} alt={batch.title} className="h-48 w-full object-cover" loading="lazy" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="green" className="shadow-sm backdrop-blur-sm">{batch.category}</Badge>
          {soldOut && <Badge variant="red" className="shadow-sm backdrop-blur-sm">Sold Out</Badge>}
        </div>
      </div>
      <CardContent className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-forest-700">{batch.cropName}</p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg font-semibold leading-snug text-forest-950">{batch.title}</h3>
          <p className="mt-1 text-sm text-muted">{batch.farmName} • {batch.district}</p>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl border border-line/70 bg-soft-green/40 p-3 text-sm text-ink">
          <p><span className="text-muted">Harvest:</span> {formatDate(batch.harvestDate)}</p>
          <p><span className="text-muted">Price:</span> {formatMoney(batch.pricePerKg)}/kg</p>
          <p><span className="text-muted">Available:</span> {formatKg(batch.availableKg)}</p>
          <p><span className="text-muted">Min order:</span> {formatKg(batch.minOrderKg)}</p>
        </div>
        <Button asChild className="mt-auto w-full">
          <Link href={`/batches/${batch.id}`}>View Details</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
