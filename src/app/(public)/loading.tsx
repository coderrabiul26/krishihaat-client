import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BatchCardSkeleton } from "@/components/batches/batch-card-skeleton";

export default function HomeLoading() {
  return (
    <div className="bg-gradient-to-b from-soft-green/70 via-canvas to-canvas">
      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2 lg:items-center">
          <div className="space-y-4">
            <Skeleton className="h-7 w-64 rounded-full" />
            <Skeleton className="h-12 w-full max-w-xl" />
            <Skeleton className="h-12 w-4/5 max-w-lg" />
            <Skeleton className="h-6 w-full max-w-xl" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-11 w-36" />
              <Skeleton className="h-11 w-40" />
            </div>
          </div>
          <Card className="border-line/80">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-2 rounded-xl border border-line/70 bg-soft-green/60 p-4">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="mb-6 space-y-2">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-8 w-72" />
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <BatchCardSkeleton key={i} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
