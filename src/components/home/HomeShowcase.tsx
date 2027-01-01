"use client";

import {
  ArrowRight,
  Compass,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { CinematicShowcase } from "@/components/home/CinematicShowcase";
import { StudioTowerSection } from "@/components/home/StudioTowerSection";

/**
 * Focused Landing Page:
 * Features the ZANSHIN-inspired samurai duel showcase followed by a clean
 * gateway linking out to the dedicated /tools, /services, and /login pages.
 */
export function HomeShowcase() {
  return (
    <>
      <CinematicShowcase />

      <section
        aria-labelledby="landing-gateway-heading"
        className="border-t border-border-subtle bg-background py-14 sm:py-16"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                ENTER THE WORKSPACE
              </span>
              <h2
                id="landing-gateway-heading"
                className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
              >
                Choose Where to Begin
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted">
                Tools, interactive service architecture, and creator account
                access each live on their own dedicated page for fast, focused
                workflows.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
              <a
                href="#studio-details"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-gold/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gold transition-colors hover:bg-amber-400 hover:text-slate-950"
              >
                Studio Tower &amp; Details ↓
              </a>
              <Link
                href="/tools"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-hover"
              >
                Open All Tools
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* 3 Clean Destination Cards */}
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Link
              href="/tools"
              className="studio-card group flex flex-col justify-between rounded-3xl border border-gold/30 bg-surface p-6 shadow-sm hover:-translate-y-1 hover:border-gold/70 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold/35 bg-amber-500/10 text-gold">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-teal-600 dark:text-teal-300">
                    4 TOOLS LIVE
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-extrabold text-foreground group-hover:text-gold">
                  Tools Studio
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Search all 24 tools and launch Image Compressor, Passport
                  Photo Maker, Signature Resizer, and YouTube Thumbnail Maker.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-gold">
                Go to /tools
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/services"
              className="studio-card group flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-6 shadow-sm hover:-translate-y-1 hover:border-gold/45 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-violet">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    PARTICLE CLOAK
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-extrabold text-foreground group-hover:text-gold">
                  Platform Services
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Explore browser-local processing guarantees, YouTube video
                  packaging, and rate-limited Edge AI architecture.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground group-hover:text-gold">
                Go to /services
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/login"
              className="studio-card group flex flex-col justify-between rounded-3xl border border-border-subtle bg-surface p-6 shadow-sm hover:-translate-y-1 hover:border-gold/45 hover:shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface-muted text-brand">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    ACCOUNT
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-extrabold text-foreground group-hover:text-gold">
                  Creator Login
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Sign in or create a profile to personalize your CreateHub AI
                  session and upcoming AI workspace features.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-foreground group-hover:text-gold">
                Go to /login
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          {/* Compact Trust Strip */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <ShieldCheck
                className="h-5 w-5 text-teal-600 dark:text-teal-300"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-display text-base font-bold text-foreground">
                Privacy-First by Design
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Images, passport sheets, and signatures process locally in your
                browser with zero personal file storage.
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <Zap className="h-5 w-5 text-gold" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold text-foreground">
                Fast on Any Connection
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Static pre-rendered routes load cleanly across desktop, tablet,
                and mobile screens.
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <Sparkles className="h-5 w-5 text-violet" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold text-foreground">
                Transparent &amp; Sustainable
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Free creative tools supported by clean ad placement and fair AI
                rate protection.
              </p>
            </div>
          </div>
        </div>
      </section>

      <StudioTowerSection />
    </>
  );
}
