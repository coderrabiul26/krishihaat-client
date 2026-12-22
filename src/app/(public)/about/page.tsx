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
    <div className="bg-stone-50">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-green-800">About KrishiHaat</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-green-950">Fresh harvests, fairly connected.</h1>
          <p className="mt-4 text-lg text-slate-700">
            KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. It helps buyers reserve upcoming
            harvests by the kilogram while giving farmer groups a clear way to list crops, manage batches, and reach
            customers directly.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border-green-100">
                <CardContent className="p-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-slate-900">{item.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 border-slate-200">
          <CardContent className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-slate-900">How it works</h2>
            <ol className="mt-4 grid gap-4 text-sm text-slate-700 sm:grid-cols-3">
              <li className="rounded-lg bg-stone-50 p-4">
                <p className="font-semibold text-green-900">1. Farmers list harvests</p>
                <p className="mt-1">Verified operators create batch listings with crop, district, harvest date, and pricing.</p>
              </li>
              <li className="rounded-lg bg-stone-50 p-4">
                <p className="font-semibold text-green-900">2. Buyers pre-order</p>
                <p className="mt-1">Buyers browse open batches and reserve the quantity they need before harvest.</p>
              </li>
              <li className="rounded-lg bg-stone-50 p-4">
                <p className="font-semibold text-green-900">3. Harvest reaches home</p>
                <p className="mt-1">Orders move with batch status so everyone can track progress from farm to delivery.</p>
              </li>
            </ol>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
