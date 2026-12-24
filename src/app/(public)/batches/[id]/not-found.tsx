import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function BatchNotFound() {
  return (
    <div className="bg-gradient-to-b from-soft-green/70 via-canvas to-canvas">
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
        <p className="eyebrow inline-flex rounded-full border border-forest-200 bg-surface px-3.5 py-1">404</p>
        <h1 className="page-title mt-4">Batch not found</h1>
        <p className="mt-3 max-w-md leading-7 text-muted">The harvest batch you are looking for does not exist or may have been removed.</p>
        <Button asChild className="mt-6">
          <Link href="/batches">Back to all batches</Link>
        </Button>
      </main>
    </div>
  );
}
