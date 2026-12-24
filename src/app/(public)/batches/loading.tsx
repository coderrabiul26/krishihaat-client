import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BatchCardSkeleton } from "@/components/batches/batch-card-skeleton";

export default function BatchesLoading() {
  return (
    <div className="bg-canvas">
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-5 w-full max-w-xl" />
        </div>

        <Card className="mb-8 border-line/80">
          <CardContent className="p-5">
            <div className="grid gap-4 md:grid-cols-5">
              <div className="md:col-span-2 space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-10 w-full" />
              </div>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
              <div className="flex items-end gap-2 md:col-span-5">
                <Skeleton className="h-10 w-28" />
                <Skeleton className="h-10 w-20" />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <BatchCardSkeleton key={i} />
          ))}
        </div>
      </main>
    </div>
  );
}
