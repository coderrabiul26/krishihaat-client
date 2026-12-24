import { HarvestAssistant } from "@/components/ai/harvest-assistant";

export default function AIAssistantPage() {
  return (
    <div className="border-b border-line/80 bg-gradient-to-b from-soft-green/60 via-canvas to-canvas">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-3xl border-b border-line pb-8">
          <p className="eyebrow inline-flex rounded-full border border-forest-200 bg-surface/90 px-3.5 py-1">AI Assistant</p>
          <h1 className="page-title mt-4">KrishiHaat Harvest Assistant</h1>
          <p className="mt-4 text-lg leading-8 text-muted">
            Ask buyer questions about open harvest batches, crop availability, prices, districts, and harvest timing.
            Answers use live KrishiHaat batch data.
          </p>
        </div>

        <div className="mt-10">
          <HarvestAssistant />
        </div>
      </main>
    </div>
  );
}
