import Link from "next/link";
import { Bot, MessageCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AIAssistantPlaceholderPage() {
  return (
    <div className="bg-stone-50">
      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
            <Sparkles className="h-4 w-4" />
            AI Assistant
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-green-950">KrishiHaat Harvest Assistant</h1>
          <p className="mt-4 text-lg text-slate-700">
            This page is a placeholder for the upcoming Harvest Assistant. In the next milestone, buyers will be able
            to ask questions about open harvest batches, prices, availability, and harvest timing.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Card className="border-green-100">
            <CardContent className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800">
                <Bot className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">What it will do</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                <li>Answer buyer questions using real open batch data from KrishiHaat.</li>
                <li>Help compare crop prices, districts, and harvest dates.</li>
                <li>Guide buyers to the right batch before they place a pre-order.</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardContent className="p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-900">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">Coming in Milestone 6</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                The chatbot experience and Gemini-powered backend integration are planned for Milestone 6. Until then,
                you can browse open batches directly.
              </p>
              <Button asChild className="mt-5">
                <Link href="/batches">Browse Harvest Batches</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
