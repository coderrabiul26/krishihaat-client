import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatMoney, gatewayStatusVariant } from "@/lib/utils";
import type { PaymentRecord } from "@/types/domain";

export function PaymentHistoryTable({ payments }: { payments: PaymentRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Payment history</CardTitle>
      </CardHeader>
      <CardContent className="px-0 sm:px-6">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crop</TableHead>
                <TableHead>Transaction</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/batches/${payment.batchId}`}
                      className="text-slate-900 underline-offset-4 hover:text-green-700 hover:underline"
                    >
                      {payment.cropName}
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{payment.tranId}</TableCell>
                  <TableCell>
                    <Link
                      href={`/orders/${payment.orderId}`}
                      className="text-green-700 underline-offset-4 hover:underline"
                    >
                      View order
                    </Link>
                  </TableCell>
                  <TableCell>{formatMoney(payment.amount)}</TableCell>
                  <TableCell>
                    <Badge variant={gatewayStatusVariant(payment.status)}>{payment.status}</Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {payment.cardType || "—"}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDateTime(payment.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
