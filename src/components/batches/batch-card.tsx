import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";
import type { Batch } from "@/types/domain";

export function BatchCard({ batch }: { batch: Batch }) {
  const soldOut = batch.status !== "open" || batch.availableKg <= 0;
  return (
    <Card className="overflow-hidden">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={batch.image} alt={batch.title} className="h-48 w-full object-cover" loading="lazy" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="green">{batch.category}</Badge>
          {soldOut && <Badge variant="red">Sold Out</Badge>}
        </div>
      </div>
      <CardContent className="space-y-3 p-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-green-800">{batch.cropName}</p>
          <h3 className="mt-1 line-clamp-2 text-lg font-semibold text-slate-900">{batch.title}</h3>
          <p className="mt-1 text-sm text-slate-600">{batch.farmName} • {batch.district}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm text-slate-700">
          <p><span className="text-slate-500">Harvest:</span> {formatDate(batch.harvestDate)}</p>
          <p><span className="text-slate-500">Price:</span> {formatMoney(batch.pricePerKg)}/kg</p>
          <p><span className="text-slate-500">Available:</span> {formatKg(batch.availableKg)}</p>
          <p><span className="text-slate-500">Min order:</span> {formatKg(batch.minOrderKg)}</p>
        </div>
        <Button asChild className="w-full">
          <Link href={`/batches/${batch.id}`}>View Details</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
