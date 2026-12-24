import Link from "next/link";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Props = {
  kind: "success" | "fail" | "cancel";
  tranId?: string;
  orderId?: string;
  batchId?: string;
  refundPending?: boolean;
  reason?: string;
  children?: React.ReactNode;
};

const copy = {
  success: {
    title: "Payment confirmed",
    message: "Your payment was verified with Stripe and your pre-order is confirmed.",
    icon: CheckCircle2,
    color: "text-forest-700",
  },
  fail: {
    title: "Payment failed",
    message: "No money was charged. You can return to the batch and try again.",
    icon: XCircle,
    color: "text-red-700",
  },
  cancel: {
    title: "Payment cancelled",
    message: "You cancelled the payment. No money was charged.",
    icon: AlertTriangle,
    color: "text-harvest-700",
  },
} as const;

export function PaymentResult({ kind, tranId, orderId, batchId, refundPending, reason, children }: Props) {
  const item = copy[kind];
  const Icon = item.icon;
  const isRefund = kind === "success" && refundPending;

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Card className="border-line/80">
        <CardContent className="p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-soft-green/70">
            <Icon className={`h-9 w-9 ${isRefund ? "text-harvest-700" : item.color}`} />
          </div>
          <h1 className="page-title mt-5">
            {isRefund ? "Payment received — order cancelled" : item.title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            {isRefund
              ? "Sold out, refund pending. This batch no longer had enough stock before your order could be confirmed. Your payment was verified and recorded; please contact support for a refund."
              : item.message}
          </p>
          {reason === "gateway_error" && (
            <p className="mt-2 text-xs text-muted">
              The gateway could not be reached. Check your orders before retrying to avoid a duplicate payment.
            </p>
          )}
          {tranId && (
            <div className="mt-5 flex justify-center">
              <Badge variant="slate" className="font-mono text-xs">{tranId}</Badge>
            </div>
          )}
          {children && <div className="mt-6 text-left">{children}</div>}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {orderId && (
              <Button asChild>
                <Link href={`/orders/${orderId}`}>View order</Link>
              </Button>
            )}
            {batchId && (
              <Button asChild variant="outline">
                <Link href={`/batches/${batchId}`}>Back to batch</Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href="/dashboard/orders">My orders</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/batches">Browse batches</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
