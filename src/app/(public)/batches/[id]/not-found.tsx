import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function BatchNotFound() {
  return (
    <div className="bg-stone-50">
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-green-800">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Batch not found</h1>
        <p className="mt-3 text-slate-600">The harvest batch you are looking for does not exist or may have been removed.</p>
        <Button asChild className="mt-6">
          <Link href="/batches">Back to all batches</Link>
        </Button>
      </main>
    </div>
  );
}
