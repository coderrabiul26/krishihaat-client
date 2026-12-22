import { PaymentResult } from "@/components/orders/payment-result";
import { PaymentSuccessDetails } from "@/components/orders/payment-success-details";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const orderId = first("orderId");
  return (
    <PaymentResult
      kind="success"
      tranId={first("tranId")}
      orderId={orderId}
      batchId={first("batchId")}
      refundPending={first("result") === "refund_pending"}
      reason={first("reason")}
    >
      {orderId && <PaymentSuccessDetails orderId={orderId} />}
    </PaymentResult>
  );
}
