import { PaymentResult } from "@/components/orders/payment-result";

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  return (
    <PaymentResult
      kind="cancel"
      tranId={first("tranId")}
      orderId={first("orderId")}
      batchId={first("batchId")}
      reason={first("reason")}
    />
  );
}
