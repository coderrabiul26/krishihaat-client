import { HomeContent } from "@/components/home/home-content";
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
      <HomeContent batches={batches} />
    </div>
  );
}
