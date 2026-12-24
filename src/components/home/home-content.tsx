"use client";

import Link from "next/link";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Leaf, MapPin, ShoppingBasket, Truck, Wallet, Sprout, ShieldCheck, BadgeCheck } from "lucide-react";
import { BatchCard } from "@/components/batches/batch-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Batch } from "@/types/domain";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" as const } },
};

const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };

const steps = [
  { icon: ShoppingBasket, title: "Choose a Harvest", text: "Browse open batches by crop, district, and harvest date. See price per kg and availability before you commit." },
  { icon: Sprout, title: "Pre-order in kg", text: "Reserve the exact kilograms you need. Minimum order and delivery details are shown clearly on every batch." },
  { icon: Wallet, title: "Pay Securely", text: "Complete payment through Stripe. Your order is confirmed only after payment is validated." },
  { icon: Truck, title: "Get It Delivered After Harvest", text: "Follow batch status from open to dispatched to delivered as farmer groups fulfill your pre-order." },
];

const whyCards = [
  { icon: Leaf, title: "Fresh from the source", text: "Pre-order upcoming harvests directly from farmer groups instead of guessing what's in the market." },
  { icon: ShieldCheck, title: "Verified farmer groups", text: "Operators are reviewed by admins before listing batches, so buyers can order with more confidence." },
  { icon: MapPin, title: "Local districts, clear timing", text: "Know where your crop comes from and when it will be harvested, with transparent batch details." },
  { icon: BadgeCheck, title: "Fair, transparent pricing", text: "See price per kg, minimum order, and delivery charge upfront—no surprise totals at checkout." },
];

function FieldMotif() {
  return (
    <svg
      viewBox="0 0 420 320"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute -right-10 bottom-0 h-full w-auto max-w-[45%] text-forest-700/10 sm:max-w-[380px]"
    >
      <circle cx="310" cy="110" r="86" fill="currentColor" opacity="0.45" />
      <circle cx="230" cy="220" r="120" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <path d="M20 300C110 250 180 278 260 228C320 190 365 198 420 165" stroke="currentColor" strokeWidth="2" opacity="0.7" />
      <path d="M20 320C120 275 205 300 290 252C350 218 385 228 420 205" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <path d="M275 300C282 242 300 196 330 152" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M300 214C270 205 258 188 255 166C282 172 298 190 300 214Z" fill="currentColor" opacity="0.7" />
      <path d="M310 184C340 174 356 156 360 134C330 140 313 158 310 184Z" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

export function HomeContent({ batches }: { batches: Batch[] }) {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-line/80 bg-gradient-to-br from-soft-green via-canvas to-harvest-50/60">
        <FieldMotif />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.p variants={fadeUp} className="inline-flex rounded-full border border-forest-200 bg-surface/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-forest-800 shadow-sm">
              Fresh harvest, direct from farmer groups
            </motion.p>
            <motion.h1 variants={fadeUp} className="mt-5 max-w-2xl font-display text-4xl font-semibold leading-[1.12] tracking-tight text-forest-950 sm:text-5xl">
              Pre-order the harvest before it leaves the farm.
            </motion.h1>
            <motion.p variants={fadeUp} className="mt-5 max-w-xl text-lg leading-8 text-muted">
              KrishiHaat connects buyers with verified farmer groups across Bangladesh. Reserve crops by the kilogram, pay securely, and follow the harvest from farm to home.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/batches">Browse Harvests</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/register">Sell Your Harvest</Link></Button>
            </motion.div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}>
            <Card className="border-line/80 bg-surface/90 shadow-card-hover backdrop-blur">
              <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
                {[
                  ["Verified operators", "Farm groups are reviewed before they can list harvests."],
                  ["Live availability", "Available kilograms update as orders are confirmed."],
                  ["Clear pricing", "See price per kg, minimum order, and delivery charge upfront."],
                  ["Local harvests", "Find crops by district and harvest date."],
                ].map(([title, text]) => (
                  <div key={title} className="rounded-xl border border-line/70 bg-soft-green/60 p-4">
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-harvest-400" />
                      <p className="font-semibold text-forest-900">{title}</p>
                    </div>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <p className="eyebrow">Open harvest batches</p>
            <h2 className="section-title mt-2">Latest crops ready for pre-order</h2>
          </div>
          <Link href="/batches" className="inline-flex items-center gap-1 text-sm font-semibold text-forest-800 transition-colors hover:text-forest-950">
            View all batches <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {batches.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center">
              <p className="font-display text-lg font-semibold text-forest-950">No open harvest batches right now.</p>
              <p className="mt-2 text-sm text-muted">Please check back soon as verified farmer groups add new harvests.</p>
            </CardContent>
          </Card>
        ) : (
          <motion.div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
            {batches.map((batch) => (
              <motion.div key={batch.id} variants={fadeUp} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="h-full">
                <BatchCard batch={batch} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section className="border-y border-line/80 bg-soft-green/45">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger} className="mx-auto max-w-2xl text-center">
            <motion.p variants={fadeUp} className="eyebrow">How KrishiHaat works</motion.p>
            <motion.h2 variants={fadeUp} className="section-title mt-2">From harvest listing to your doorstep</motion.h2>
            <motion.p variants={fadeUp} className="mt-3 leading-7 text-muted">A simple four-step flow that keeps buyers and farmer groups on the same page.</motion.p>
          </motion.div>

          <motion.div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.title} variants={fadeUp} className="h-full">
                  <Card className="h-full border-line/80">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-800"><Icon className="h-5 w-5" /></div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-harvest-700">Step {index + 1}</span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold text-forest-950">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted">{step.text}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger} className="grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <motion.p variants={fadeUp} className="eyebrow">Why buy from farmers</motion.p>
            <motion.h2 variants={fadeUp} className="section-title mt-2">A fairer harvest market for buyers and growers</motion.h2>
            <motion.p variants={fadeUp} className="mt-3 max-w-xl leading-7 text-muted">KrishiHaat makes pre-ordering farm produce simple, transparent, and local—so good harvests find the right homes.</motion.p>
          </div>
          <motion.div variants={fadeUp} className="rounded-2xl border border-harvest-200 bg-harvest-50/70 p-6">
            <p className="text-sm font-semibold text-forest-900">Built for real harvest flows</p>
            <p className="mt-2 text-sm leading-6 text-muted">From crop listing to payment and delivery status, every step is tracked so buyers know what they ordered and farmer groups know what to fulfill.</p>
          </motion.div>
        </motion.div>

        <motion.div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
          {whyCards.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.title} variants={fadeUp} className="h-full">
                <Card className="h-full border-line/80">
                  <CardContent className="p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-harvest-50 text-harvest-700"><Icon className="h-5 w-5" /></div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-forest-950">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </section>
    </main>
  );
}
