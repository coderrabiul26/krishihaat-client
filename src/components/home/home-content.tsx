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
  { icon: Wallet, title: "Pay Securely", text: "Complete payment through SSLCommerz. Your order is confirmed only after payment is validated." },
  { icon: Truck, title: "Get It Delivered After Harvest", text: "Follow batch status from open to dispatched to delivered as farmer groups fulfill your pre-order." },
];

const whyCards = [
  { icon: Leaf, title: "Fresh from the source", text: "Pre-order upcoming harvests directly from farmer groups instead of guessing what's in the market." },
  { icon: ShieldCheck, title: "Verified farmer groups", text: "Operators are reviewed by admins before listing batches, so buyers can order with more confidence." },
  { icon: MapPin, title: "Local districts, clear timing", text: "Know where your crop comes from and when it will be harvested, with transparent batch details." },
  { icon: BadgeCheck, title: "Fair, transparent pricing", text: "See price per kg, minimum order, and delivery charge upfront—no surprise totals at checkout." },
];

export function HomeContent({ batches }: { batches: Batch[] }) {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2 lg:items-center">
        <motion.div initial="hidden" animate="show" variants={stagger}>
          <motion.p variants={fadeUp} className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
            Fresh harvest, direct from farmer groups
          </motion.p>
          <motion.h1 variants={fadeUp} className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-green-950 sm:text-5xl">
            Pre-order the harvest before it leaves the farm.
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-4 max-w-xl text-lg text-slate-700">
            KrishiHaat connects buyers with verified farmer groups across Bangladesh. Reserve crops by the kilogram, pay securely, and follow the harvest from farm to home.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-6 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/batches">Browse Harvests</Link></Button>
            <Button asChild variant="outline" size="lg"><Link href="/register">Sell Your Harvest</Link></Button>
          </motion.div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}>
          <Card className="border-green-100 bg-white/80">
            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
              {[
                ["Verified operators", "Farm groups are reviewed before they can list harvests."],
                ["Live availability", "Available kilograms update as orders are confirmed."],
                ["Clear pricing", "See price per kg, minimum order, and delivery charge upfront."],
                ["Local harvests", "Find crops by district and harvest date."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-lg bg-green-50/70 p-4">
                  <p className="font-medium text-green-900">{title}</p>
                  <p className="mt-1 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-green-800">Open harvest batches</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-900">Latest crops ready for pre-order</h2>
          </div>
          <Link href="/batches" className="inline-flex items-center gap-1 text-sm font-medium text-green-800 hover:text-green-900">
            View all batches <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {batches.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-lg font-medium text-slate-900">No open harvest batches right now.</p>
              <p className="mt-2 text-sm text-slate-600">Please check back soon as verified farmer groups add new harvests.</p>
            </CardContent>
          </Card>
        ) : (
          <motion.div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
            {batches.map((batch) => (
              <motion.div key={batch.id} variants={fadeUp} whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                <BatchCard batch={batch} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section className="border-y border-green-100 bg-white/70">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger} className="mx-auto max-w-2xl text-center">
            <motion.p variants={fadeUp} className="text-sm font-medium uppercase tracking-wide text-green-800">How KrishiHaat works</motion.p>
            <motion.h2 variants={fadeUp} className="mt-2 text-3xl font-semibold text-slate-900">From harvest listing to your doorstep</motion.h2>
            <motion.p variants={fadeUp} className="mt-3 text-slate-600">A simple four-step flow that keeps buyers and farmer groups on the same page.</motion.p>
          </motion.div>

          <motion.div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.title} variants={fadeUp}>
                  <Card className="h-full border-green-100">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-800"><Icon className="h-5 w-5" /></div>
                        <span className="text-sm font-semibold text-green-700">Step {index + 1}</span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-slate-900">{step.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{step.text}</p>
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
            <motion.p variants={fadeUp} className="text-sm font-medium uppercase tracking-wide text-green-800">Why buy from farmers</motion.p>
            <motion.h2 variants={fadeUp} className="mt-2 text-3xl font-semibold text-slate-900">A fairer harvest market for buyers and growers</motion.h2>
            <motion.p variants={fadeUp} className="mt-3 max-w-xl text-slate-600">KrishiHaat makes pre-ordering farm produce simple, transparent, and local—so good harvests find the right homes.</motion.p>
          </div>
          <motion.div variants={fadeUp} className="rounded-2xl border border-green-100 bg-green-50/60 p-6">
            <p className="text-sm font-medium text-green-900">Built for real harvest flows</p>
            <p className="mt-2 text-sm leading-6 text-slate-700">From crop listing to payment and delivery status, every step is tracked so buyers know what they ordered and farmer groups know what to fulfill.</p>
          </motion.div>
        </motion.div>

        <motion.div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={stagger}>
          {whyCards.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div key={item.title} variants={fadeUp}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Icon className="h-5 w-5" /></div>
                    <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.text}</p>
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
