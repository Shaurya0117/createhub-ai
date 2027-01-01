import {
  ArrowRight,
  Cpu,
  Image as ImageIcon,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ads/AdSlot";
import { ParticleCloakPlate } from "@/components/services/ParticleCloakPlate";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Services & Platform Capabilities — ${siteConfig.name}`,
  description:
    "Explore CreateHub AI's core online creative services: privacy-first browser image utilities, YouTube packaging studio, and rate-limited AI workflows.",
  path: "/services",
});

const SERVICE_SUITES = [
  {
    index: "01",
    title: "Browser-Local Image & Document Craft",
    badge: "Zero Server Upload",
    icon: ImageIcon,
    accent: "text-teal-600 dark:text-teal-300",
    description:
      "Fast photo compression, passport and visa A4 print layouts, signature KB tuning, and format conversions executed directly inside your browser memory.",
    links: [
      { label: "Image Compressor", href: "/tools/image-compressor" },
      { label: "Passport Photo Maker", href: "/tools/passport-photo-maker" },
      { label: "Signature Resizer", href: "/tools/signature-resizer" },
    ],
  },
  {
    index: "02",
    title: "YouTube Creator & Packaging Studio",
    badge: "1280×720 HD",
    icon: Video,
    accent: "text-gold",
    description:
      "Build high-CTR thumbnails with layered typography, timestamp safe-zone checks, and live Mobile/Desktop YouTube feed simulations before publishing.",
    links: [
      { label: "YouTube Thumbnail Maker", href: "/tools/youtube-thumbnail-maker" },
      { label: "Explore YouTube Hub", href: "/youtube-tools" },
    ],
  },
  {
    index: "03",
    title: "Protected Edge AI Creation",
    badge: "Phases 5–6 Rollout",
    icon: Cpu,
    accent: "text-violet",
    description:
      "Text-to-image generation, social captions, and creator writing helpers engineered behind server-side secret isolation, Turnstile verification, and fair daily caps.",
    links: [{ label: "View AI Tools Hub", href: "/ai-tools" }],
  },
];

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Interactive Particle Cloak Reveal Plate */}
      <ParticleCloakPlate
        headline="CRAFT AT SPEED"
        caption="CreateHub AI Services · Browser Image Craft · YouTube Studio · Protected Edge AI"
      />

      {/* Core Service Pillars */}
      <section aria-labelledby="services-pillars" className="mt-14">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
              01 // PLATFORM SERVICES
            </span>
            <h2
              id="services-pillars"
              className="mt-1 font-display text-3xl font-extrabold tracking-tight text-foreground"
            >
              Three Studios. Zero Friction.
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Every capability on {siteConfig.name} is built for fast mobile
              loading, strict privacy, and long-term sustainability.
            </p>
          </div>
          <Link
            href="/tools"
            className="shrink-0 font-mono text-xs font-semibold text-gold hover:underline"
          >
            Browse all tools →
          </Link>
        </div>

        <div className="mt-3 h-px w-full bg-gradient-to-r from-border-subtle via-gold/30 to-transparent" />

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {SERVICE_SUITES.map((suite) => {
            const Icon = suite.icon;
            return (
              <div
                key={suite.index}
                className="studio-card flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted/70">
                      <Icon className={`h-5 w-5 ${suite.accent}`} aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                      {suite.index} · {suite.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-extrabold text-foreground">
                    {suite.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {suite.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2 border-t border-border-subtle/70 pt-4">
                  {suite.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-gold transition-colors hover:bg-amber-400 hover:text-slate-950"
                    >
                      {link.label}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <AdSlot variant="leaderboard" className="my-12" />

      {/* Technical & Privacy Service Guarantees */}
      <section aria-labelledby="service-guarantees" className="mt-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <Lock className="h-5 w-5 text-teal-600 dark:text-teal-300" aria-hidden="true" />
            <h3 id="service-guarantees" className="mt-3 font-display text-base font-bold text-foreground">
              Zero File Retention
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Passport photos, signatures, and compressed images never touch an
              external storage bucket.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <ShieldCheck className="h-5 w-5 text-gold" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-bold text-foreground">
              EXIF Metadata Stripped
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Canvas re-encoding strips GPS coordinates and camera serial tags
              automatically on export.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <Sparkles className="h-5 w-5 text-violet" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-bold text-foreground">
              Abuse-Protected AI
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Server secrets, Turnstile checks, and per-IP caps keep generative
              services stable and sustainable.
            </p>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <Layers className="h-5 w-5 text-rose-500" aria-hidden="true" />
            <h3 className="mt-3 font-display text-base font-bold text-foreground">
              Modular Expansion
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Built to integrate PDF, Graphic Design, Text, Developer, and
              Education suites cleanly over time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
