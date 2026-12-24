import { Leaf, ShieldCheck, Sprout, Truck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const values = [
  {
    title: "Direct from farmer groups",
    text: "KrishiHaat connects buyers with verified farmer groups so harvests can be pre-ordered before they leave the farm.",
    icon: Sprout,
  },
  {
    title: "Verified operators",
    text: "Operator accounts are reviewed by admins before they can create harvest batches, helping keep listings trustworthy.",
    icon: ShieldCheck,
  },
  {
    title: "Clear pre-order details",
    text: "Buyers can see crop, district, harvest date, price per kg, minimum order, and delivery charge before placing an order.",
    icon: Leaf,
  },
  {
    title: "Farm to home flow",
    text: "The platform is built to track harvest batches from listing to delivery with transparent order and payment records.",
    icon: Truck,
  },
];

export default function AboutPage() {
  return (
    <div className="border-b border-line/80 bg-gradient-to-b from-soft-green/60 via-canvas to-canvas">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-3xl border-b border-line pb-8">
          <p className="eyebrow">About KrishiHaat</p>
          <h1 className="page-title mt-3">Fresh harvests, fairly connected.</h1>
          <p className="mt-4 text-lg leading-8 text-muted">
            KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. It helps buyers reserve upcoming
            harvests while giving farmer groups a clear way to list crops, manage batches, and reach
            customers directly.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border-line/80">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 font-display text-lg font-semibold text-forest-950">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 border-line/80">
          <CardContent className="p-6 sm:p-8">
            <h2 className="section-title">How it works</h2>
            <ol className="mt-4 grid gap-4 text-sm text-ink sm:grid-cols-3">
              <li className="rounded-xl border border-line/70 bg-soft-green/50 p-4">
                <p className="font-semibold text-forest-900">1. Farmers list harvests</p>
                <p className="mt-1 leading-6 text-muted">Verified operators create batch listings with crop, district, harvest date, and pricing.</p>
              </li>
              <li className="rounded-xl border border-line/70 bg-soft-green/50 p-4">
                <p className="font-semibold text-forest-900">2. Buyers pre-order</p>
                <p className="mt-1 leading-6 text-muted">Buyers browse open batches and reserve the quantity they need before harvest.</p>
              </li>
              <li className="rounded-xl border border-line/70 bg-soft-green/50 p-4">
                <p className="font-semibold text-forest-900">3. Harvest reaches home</p>
                <p className="mt-1 leading-6 text-muted">Orders move with batch status so everyone can track progress from farm to delivery.</p>
              </li>
            </ol>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
