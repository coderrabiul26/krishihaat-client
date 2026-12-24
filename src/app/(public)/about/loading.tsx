import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AboutLoading() {
  return (
    <div className="bg-gradient-to-b from-soft-green/60 via-canvas to-canvas">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-3xl space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-full max-w-lg" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-line/80">
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
