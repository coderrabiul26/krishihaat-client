import Link from "next/link";
import { Leaf, Mail, Phone, MapPin } from "lucide-react";
import { CROP_CATEGORIES } from "@/lib/constants/domain";

function XLogo({ className }: { className?: string }) {
  // New X logo (not the old Twitter bird).
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai-assistant", label: "AI Assistant" },
  { href: "/about", label: "About" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

function FacebookLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M22 12.06C22 6.504 17.523 2 12 2S2 6.504 2 12.06c0 5.022 3.656 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.522 1.492-3.916 3.777-3.916 1.094 0 2.238.197 2.238.197v2.476h-1.26c-1.243 0-1.63.776-1.63 1.572v1.886h2.773l-.443 2.91h-2.33V22c4.782-.756 8.437-4.918 8.437-9.94Z" />
    </svg>
  );
}

function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5Zm4.25 4a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Zm0 1.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm5.2-2.2a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1Z" />
    </svg>
  );
}

function YouTubeLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M23.498 6.186a3.005 3.005 0 0 0-2.118-2.129C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.38.512A3.005 3.005 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.005 3.005 0 0 0 2.118 2.129c1.875.512 9.38.512 9.38.512s7.505 0 9.38-.512a3.005 3.005 0 0 0 2.118-2.129C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

const socialLinks = [
  { href: "https://x.com", label: "X", icon: XLogo },
  { href: "https://www.facebook.com", label: "Facebook", icon: FacebookLogo },
  { href: "https://www.instagram.com", label: "Instagram", icon: InstagramLogo },
  { href: "https://www.youtube.com", label: "YouTube", icon: YouTubeLogo },
];

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-harvest-400/30 bg-forest-950 text-forest-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-2" aria-label="KrishiHaat home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-700 text-white shadow-sm">
              <Leaf className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-white">KrishiHaat</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-forest-200/80">
            Farm-to-home harvest pre-orders across Bangladesh. Fresh crops, fair prices, and direct support for verified farmer groups.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {socialLinks.map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-forest-700 text-forest-200 transition-colors hover:border-harvest-400 hover:bg-forest-800 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2 text-sm">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link href={link.href} className="text-forest-200/80 transition-colors hover:text-harvest-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">Crop Categories</h3>
          <ul className="mt-4 space-y-2 text-sm text-forest-200/80">
            {CROP_CATEGORIES.map((category) => (
              <li key={category}>
                <Link href={`/batches?category=${encodeURIComponent(category)}`} className="transition-colors hover:text-harvest-300">
                  {category}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-forest-200/80">
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-harvest-300" />
              <a href="mailto:support@krishihaat.com" className="hover:text-harvest-300">support@krishihaat.com</a>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-harvest-300" />
              <a href="tel:+8801700000000" className="hover:text-harvest-300">+880 1700-000000</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-harvest-300" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-forest-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-sm text-forest-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} KrishiHaat. All rights reserved.</p>
          <p>Fresh from farm to home.</p>
        </div>
      </div>
    </footer>
  );
}
