import Link from "next/link";
import { BatchCard } from "@/components/batches/batch-card";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { publicFetch } from "@/lib/public-api";
import { BANGLADESH_DISTRICTS } from "@/lib/constants/districts";
import { BATCH_SORT_OPTIONS, CROP_CATEGORIES } from "@/lib/constants/domain";
import type { PaginatedBatches } from "@/types/domain";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function buildQuery(params: SearchParams): string {
  const q = new URLSearchParams();
  const search = first(params.search).trim();
  const category = first(params.category).trim();
  const district = first(params.district).trim();
  const sort = first(params.sort).trim();
  const page = first(params.page).trim();

  if (search) q.set("search", search);
  if (category) q.set("category", category);
  if (district) q.set("district", district);
  if (sort) q.set("sort", sort);
  if (page) q.set("page", page);
  q.set("limit", "9");

  return q.toString();
}

async function getBatches(params: SearchParams): Promise<PaginatedBatches> {
  const query = buildQuery(params);
  const res = await publicFetch<PaginatedBatches>(`/batches?${query}`);
  return res.data ?? { batches: [], total: 0, page: 1, totalPages: 1 };
}

function pageItems(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  const items: Array<number | "ellipsis"> = [1];
  if (start > 2) items.push("ellipsis");
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push("ellipsis");
  items.push(total);
  return items;
}

export default async function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const data = await getBatches(params);
  const search = first(params.search);
  const category = first(params.category);
  const district = first(params.district);
  const sort = first(params.sort) || "latest";
  const page = data.page;

  const makePageHref = (nextPage: number) => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (category) q.set("category", category);
    if (district) q.set("district", district);
    if (sort && sort !== "latest") q.set("sort", sort);
    if (nextPage > 1) q.set("page", String(nextPage));
    const s = q.toString();
    return s ? `/batches?${s}` : "/batches";
  };

  return (
    <div className="bg-canvas">
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-7 border-b border-line pb-5">
          <p className="eyebrow">Browse harvests</p>
          <h1 className="page-title mt-2">Open pre-order batches</h1>
          <p className="mt-2 max-w-2xl leading-7 text-muted">Search by crop or title, filter by category and district, and sort by price or harvest date.</p>
        </div>

        <Card className="mb-8 border-line/80">
          <CardContent className="p-5">
            <form className="grid gap-4 md:grid-cols-5" action="/batches" method="GET">
              <div className="md:col-span-2">
                <Label htmlFor="search">Search</Label>
                <Input id="search" name="search" defaultValue={search} placeholder="Crop name or batch title" />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select id="category" name="category" defaultValue={category}>
                  <option value="">All categories</option>
                  {CROP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="district">District</Label>
                <Select id="district" name="district" defaultValue={district}>
                  <option value="">All districts</option>
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="sort">Sort</Label>
                <Select id="sort" name="sort" defaultValue={sort}>
                  {BATCH_SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end gap-2 md:col-span-5">
                <Button type="submit">Apply filters</Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/batches">Reset</Link>
                </Button>
                <p className="ml-auto text-sm text-muted">{data.total} result{data.total === 1 ? "" : "s"}</p>
              </div>
            </form>
          </CardContent>
        </Card>

        {data.batches.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center">
              <p className="font-display text-lg font-semibold text-forest-950">No batches found.</p>
              <p className="mt-2 text-sm text-muted">Try a different search, category, district, or sort option.</p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/batches">Reset filters</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.batches.map((batch) => (
                <BatchCard key={batch.id} batch={batch} />
              ))}
            </div>

            <nav aria-label="Batch pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
              <Button asChild variant="outline" size="sm" disabled={page <= 1}>
                <Link href={makePageHref(page - 1)} aria-disabled={page <= 1} className={page <= 1 ? "pointer-events-none opacity-50" : ""}>
                  Previous
                </Link>
              </Button>

              <div className="flex items-center gap-1">
                {pageItems(page, data.totalPages).map((item, index) =>
                  item === "ellipsis" ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-sm text-muted">…</span>
                  ) : (
                    <Link
                      key={item}
                      href={makePageHref(item)}
                      aria-current={item === page ? "page" : undefined}
                      className={cn(
                        "inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2.5 text-sm font-medium transition-colors",
                        item === page
                          ? "border-forest-800 bg-forest-700 text-white shadow-sm"
                          : "border-line bg-surface text-forest-900 hover:border-forest-300 hover:bg-soft-green",
                      )}
                    >
                      {item}
                    </Link>
                  ),
                )}
              </div>

              <Button asChild variant="outline" size="sm" disabled={page >= data.totalPages}>
                <Link href={makePageHref(page + 1)} aria-disabled={page >= data.totalPages} className={page >= data.totalPages ? "pointer-events-none opacity-50" : ""}>
                  Next
                </Link>
              </Button>
              <p className="w-full text-center text-xs text-muted">Page {page} of {data.totalPages}</p>
            </nav>
          </>
        )}
      </main>
    </div>
  );
}
