"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { formatDate, formatKg, formatMoney } from "@/lib/utils";

type SuggestedBatch = {
  id: string;
  title: string;
  cropName: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  pricePerKg: number;
};

type AssistantReply = {
  reply: string;
  suggestedBatches: SuggestedBatch[];
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  suggestions?: SuggestedBatch[];
};

const STARTER_QUESTIONS = [
  "What mango batches are open in Rajshahi?",
  "I need 10 kg of vegetables. What is available?",
  "Which batch has the soonest harvest date?",
];

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function HarvestAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hi! I’m the KrishiHaat Harvest Assistant. Ask me about open harvest batches, prices, availability, districts, or harvest timing.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    authClient
      .getSession()
      .then(({ data }) => {
        if (mounted) setIsLoggedIn(Boolean(data?.session));
      })
      .catch(() => {
        if (mounted) setIsLoggedIn(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const message = text.trim();
    if (!message || loading) return;

    if (isLoggedIn === false) {
      setError("Please log in as a buyer to use the Harvest Assistant.");
      return;
    }

    setError(null);
    setInput("");
    setMessages((current) => [...current, { id: makeId(), role: "user", text: message }]);
    setLoading(true);

    try {
      const res = await apiFetch<AssistantReply>("/ai/assist", {
        method: "POST",
        body: JSON.stringify({ message, context: { page: "ai-assistant" } }),
      });

      if (!res.success || !res.data) {
        throw new Error(res.message || "The AI assistant could not answer right now.");
      }

      const data = res.data;
      setMessages((current) => [
        ...current,
        {
          id: makeId(),
          role: "assistant",
          text: data.reply,
          suggestions: data.suggestedBatches ?? [],
        },
      ]);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "The AI assistant is unavailable right now.";
      setError(msg);
      setMessages((current) => [
        ...current,
        {
          id: makeId(),
          role: "assistant",
          text: "I couldn't get an answer right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="border-line/80">
        <CardContent className="p-0">
          <div className="border-b border-line/70 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-forest-950">Harvest Assistant</p>
                <p className="text-xs text-muted">Answers are based on live open batch data.</p>
              </div>
            </div>
          </div>

          <div className="max-h-[55vh] space-y-4 overflow-y-auto px-5 py-5">
            {messages.map((message) => (
              <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-md bg-forest-700 px-4 py-3 text-sm text-white shadow-sm"
                      : "max-w-[85%] rounded-2xl rounded-bl-md border border-line/70 bg-soft-green/60 px-4 py-3 text-sm text-ink"
                  }
                >
                  <p className="whitespace-pre-wrap leading-6">{message.text}</p>

                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {message.suggestions.map((batch) => (
                        <Link
                          key={batch.id}
                          href={`/batches/${batch.id}`}
                          className="block rounded-xl border border-line bg-surface px-3 py-2 text-ink transition-colors hover:border-forest-300 hover:bg-soft-green"
                        >
                          <p className="font-semibold text-forest-950">{batch.title}</p>
                          <p className="mt-1 text-xs text-muted">
                            {batch.cropName} · {batch.district} · Harvest {formatDate(batch.harvestDate)}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatMoney(batch.pricePerKg)}/kg · {formatKg(batch.availableKg)} available
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md border border-line/70 bg-soft-green/60 px-4 py-3 text-sm text-muted">
                  <p className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Thinking...
                  </p>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-line/70 px-5 py-4">
            {error && <p className="mb-3 text-sm text-red-700">{error}</p>}

            {isLoggedIn === false && (
              <div className="mb-3 rounded-xl border border-harvest-200 bg-harvest-50 p-3 text-sm text-harvest-900">
                Please{" "}
                <Link href="/login?next=/ai-assistant" className="font-medium underline">
                  log in
                </Link>{" "}
                to ask the Harvest Assistant a question.
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="space-y-3"
            >
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about crops, prices, districts, or harvest dates..."
                maxLength={800}
                rows={3}
                disabled={loading}
              />
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted">Buyer account required. Gemini runs on the server.</p>
                <Button type="submit" disabled={loading || !input.trim()}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Send
                </Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="border-line/80">
          <CardContent className="p-5">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-forest-800">
              <Sparkles className="h-4 w-4 text-harvest-500" />
              Try asking
            </p>
            <div className="mt-3 space-y-2">
              {STARTER_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => void sendMessage(question)}
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm text-ink transition-colors hover:border-forest-300 hover:bg-soft-green"
                  disabled={loading}
                >
                  {question}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-line/80">
          <CardContent className="p-5 text-sm text-muted">
            <p className="font-semibold text-forest-950">What this assistant can do</p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Find open batches by crop, district, or harvest timing.</li>
              <li>Explain prices and availability from current platform data.</li>
              <li>Suggest batches to review before placing a pre-order.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
