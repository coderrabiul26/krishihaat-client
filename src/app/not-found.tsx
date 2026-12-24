import Link from "next/link";
import { Button } from "@/components/ui/button";

function FarmIllustration() {
  return (
    <svg
      viewBox="0 0 320 220"
      fill="none"
      aria-hidden="true"
      className="mx-auto h-52 w-80 max-w-full"
    >
      <circle cx="236" cy="52" r="28" fill="#EBD394" opacity="0.65" />
      <path d="M20 178C90 152 160 160 224 138C264 124 292 126 310 116" stroke="#8FB79C" strokeWidth="2" />
      <path d="M12 196C92 168 170 178 238 154C276 140 298 144 312 136" stroke="#BCD6C4" strokeWidth="2" />
      <path d="M14 210C96 184 180 194 248 170C282 158 300 160 314 154" stroke="#DDEBE1" strokeWidth="2" />
      {/* Farmhouse */}
      <path d="M86 148V104L130 76L174 104V148H86Z" fill="#FFFFFF" stroke="#174835" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M74 108L130 70L186 108" stroke="#174835" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M118 148V120H142V148" fill="#F1F6F2" stroke="#174835" strokeWidth="2" />
      <rect x="96" y="114" width="14" height="14" rx="2" fill="#EBD394" stroke="#174835" strokeWidth="1.5" />
      <rect x="150" y="114" width="14" height="14" rx="2" fill="#EBD394" stroke="#174835" strokeWidth="1.5" />
      {/* Sprout */}
      <path d="M232 176V140" stroke="#245C42" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M232 154C212 151 203 140 202 126C220 129 230 139 232 154Z" fill="#5E9272" />
      <path d="M232 146C252 142 262 130 264 116C246 119 235 130 232 146Z" fill="#3A7456" />
      {/* Harvest basket */}
      <path d="M248 196H296L290 214H254L248 196Z" fill="#EBD394" stroke="#936A22" strokeWidth="2" strokeLinejoin="round" />
      <path d="M256 196C258 184 286 184 288 196" stroke="#936A22" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function NotFound() {
  return (
    <div className="bg-gradient-to-b from-soft-green/70 via-canvas to-canvas">
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
        <FarmIllustration />
        <p className="eyebrow mt-6">404 · Field not found</p>
        <h1 className="page-title mt-2">This harvest page could not be found</h1>
        <p className="mt-3 max-w-md leading-7 text-muted">The page you requested may have moved or the batch is no longer available.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/">Back to Home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
