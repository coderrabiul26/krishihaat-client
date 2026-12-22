import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  formatDateTime,
  formatKg,
  formatMoney,
  orderStatusVariant,
  paymentStatusVariant,
} from "@/lib/utils";
import type { Order } from "@/types/domain";

export function OrderCard({
  order,
  showBuyerDetails = false,
  showImage = false,
}: {
  order: Order;
  showBuyerDetails?: boolean;
  showImage?: boolean;
}) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div className="flex min-w-0 items-center gap-3">
          {showImage && order.image ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={order.image}
              alt={order.batchTitle}
              className="h-12 w-12 shrink-0 rounded-md border border-slate-200 object-cover"
              loading="lazy"
            />
          ) : null}
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{order.batchTitle}</CardTitle>
            <p className="mt-1 text-xs text-slate-500">
              {formatDateTime(order.createdAt)} · {order.tranId}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Badge variant={orderStatusVariant(order.status)}>{order.status}</Badge>
          <Badge variant={paymentStatusVariant(order.paymentStatus)}>
            {order.paymentStatus.replace("_", " ")}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
        {showBuyerDetails && (
          <div className="sm:col-span-2 rounded-lg bg-slate-50 px-3 py-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Buyer</p>
            <p className="mt-0.5 font-medium text-slate-900">{order.buyerName}</p>
            <p className="text-xs text-slate-600">
              {order.buyerPhone} · {order.buyerEmail}
            </p>
          </div>
        )}
        <div>
          <p className="text-slate-500">Crop / farm</p>
          <p className="font-medium">{order.cropName}</p>
          <p className="text-xs text-slate-500">{order.farmName}</p>
        </div>
        <div>
          <p className="text-slate-500">Quantity</p>
          <p className="font-medium">{formatKg(order.quantityKg)}</p>
          <p className="text-xs text-slate-500">
            {formatMoney(order.pricePerKg)} per kg · harvest {formatDate(order.harvestDate)}
          </p>
        </div>
        <div>
          <p className="text-slate-500">Delivery</p>
          <p className="font-medium">{order.deliveryDistrict}</p>
          <p className="text-xs text-slate-500">{order.deliveryAddress}</p>
        </div>
        <div>
          <p className="text-slate-500">Total paid / payable</p>
          <p className="font-semibold text-green-700">{formatMoney(order.totalAmount)}</p>
          <p className="text-xs text-slate-500">Delivery {formatMoney(order.deliveryCharge)}</p>
        </div>
        <div className="sm:col-span-2">
          <Link
            href={`/batches/${order.batchId}`}
            className="text-sm font-medium text-green-700 underline-offset-4 hover:underline"
          >
            View batch details
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
