import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="bg-stone-50">
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
        <p className="text-sm font-medium uppercase tracking-wide text-green-800">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-3 text-slate-600">The page you requested could not be found.</p>
        <div className="mt-6 flex gap-3">
          <Button asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
