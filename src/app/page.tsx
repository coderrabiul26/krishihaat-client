import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BatchCard } from "@/components/batches/batch-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { publicFetch } from "@/lib/public-api";
import type { PaginatedBatches } from "@/types/domain";

async function getLatestBatches(): Promise<PaginatedBatches | null> {
  try {
    const res = await publicFetch<PaginatedBatches>("/batches?available=true&limit=6&sort=latest&page=1");
    return res.data ?? null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const data = await getLatestBatches();
  const batches = data?.batches ?? [];

  return (
    <div className="bg-gradient-to-b from-green-50 via-stone-50 to-white">
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
              Fresh harvest, direct from farmer groups
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-green-950 sm:text-5xl">
              Pre-order the harvest before it leaves the farm.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-slate-700">
              KrishiHaat connects buyers with verified farmer groups across Bangladesh. Reserve crops by the kilogram,
              pay securely, and follow the harvest from farm to home.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/batches">Browse Open Batches</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/register">Join as Buyer or Operator</Link>
              </Button>
            </div>
          </div>
          <Card className="border-green-100 bg-white/80">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
              {[
                ["Verified operators", "Farm groups are reviewed before they can list harvests."],
                ["Live availability", "Available kilograms update as orders are confirmed."],
                ["Clear pricing", "See price per kg, minimum order, and delivery charge upfront."],
                ["Local harvests", "Find crops by district and harvest date."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-lg bg-green-50/70 p-4">
                  <p className="font-medium text-green-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-wide text-green-800">Open harvest batches</p>
              <h2 className="mt-1 text-2xl font-semibold text-slate-900">Latest crops ready for pre-order</h2>
            </div>
            <Link href="/batches" className="inline-flex items-center gap-1 text-sm font-medium text-green-800 hover:text-green-900">
              View all batches <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {batches.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-lg font-medium text-slate-900">No open harvest batches right now.</p>
                <p className="mt-2 text-sm text-slate-600">Please check back soon as verified farmer groups add new harvests.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard key={batch.id} batch={batch} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
