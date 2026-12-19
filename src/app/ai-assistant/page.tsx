import { HarvestAssistant } from "@/components/ai/harvest-assistant";

export default function AIAssistantPage() {
  return (
    <div className="bg-stone-50">
      <main className="mx-auto max-w-6xl px-4 py-12">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
            AI Assistant
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-green-950">KrishiHaat Harvest Assistant</h1>
          <p className="mt-4 text-lg text-slate-700">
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
