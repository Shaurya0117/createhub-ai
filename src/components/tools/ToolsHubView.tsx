"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { AdSlot } from "@/components/ads/AdSlot";
import { HomeSearch } from "@/components/home/HomeSearch";
import { ToolCard } from "@/components/home/ToolCard";
import { ToolPreviewModal } from "@/components/home/ToolPreviewModal";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { siteConfig } from "@/config/site";
import { ACTIVE_CATEGORIES, UPCOMING_CATEGORIES } from "@/data/categories";
import { TOOLS_REGISTRY, searchTools } from "@/data/tools";
import { useSearchParams } from "next/navigation";
import type { ToolCategoryId, ToolItem } from "@/types/tools";

function ToolsDirectoryGrid({
  onPreview,
}: {
  onPreview: (tool: ToolItem) => void;
}) {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<"all" | ToolCategoryId>("all");
  const [onlyLive, setOnlyLive] = useState(false);

  const filteredTools = useMemo(() => {
    const base = query.trim() ? searchTools(query) : TOOLS_REGISTRY;
    return base
      .filter((tool) => {
        if (category !== "all" && tool.category !== category) return false;
        if (onlyLive && tool.status !== "live") return false;
        return true;
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === "live" ? -1 : 1;
        return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
      });
  }, [query, category, onlyLive]);

  const liveCount = TOOLS_REGISTRY.filter((t) => t.status === "live").length;

  return (
    <>
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
        <div className="relative">
          <label htmlFor="directory-filter" className="sr-only">
            Filter all tools
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="directory-filter"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by name, format, or workflow (e.g., passport, 20kb, png, youtube)..."
            className="h-11 w-full rounded-xl border border-border-subtle bg-background pr-10 pl-10 text-sm text-foreground placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === "all"
                  ? "bg-brand text-white"
                  : "border border-border-subtle bg-surface-muted/60 text-muted hover:text-foreground"
              }`}
            >
              All ({TOOLS_REGISTRY.length})
            </button>
            {ACTIVE_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat.id
                    ? "bg-brand text-white"
                    : "border border-border-subtle bg-surface-muted/60 text-muted hover:text-foreground"
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyLive((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              onlyLive
                ? "border-teal-500/50 bg-teal-500/15 text-teal-700 dark:text-teal-300"
                : "border-border-subtle bg-surface text-muted hover:text-foreground"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            Live Only ({liveCount})
          </button>
        </div>
      </div>

      {filteredTools.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} onPreview={onPreview} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-border-subtle bg-surface p-10 text-center text-sm text-muted">
          No tools matched your current filter. Try clearing the search box or
          switching categories.
        </div>
      )}
    </>
  );
}

export function ToolsHubView() {
  const [previewTool, setPreviewTool] = useState<ToolItem | null>(null);
  const liveTools = TOOLS_REGISTRY.filter((t) => t.status === "live");

  return (
    <>
      {/* Hero Search Section */}
      <section className="relative overflow-hidden border-b border-border-subtle bg-gradient-to-b from-surface-muted/40 via-background to-background pt-12 pb-12 sm:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[640px] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-surface px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-widest text-gold shadow-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{siteConfig.tagline}</span>
          </div>

          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            What do you want to{" "}
            <span className="bg-gradient-to-r from-amber-500 via-amber-400 to-violet-400 bg-clip-text text-transparent">
              create today?
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-muted">
            Design 1280×720 YouTube thumbnails, compress and convert images
            privately in your browser, and craft creator assets without
            watermarks or forced accounts.
          </p>

          <HomeSearch onSelectTool={setPreviewTool} />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="h-4 w-4 text-teal-600 dark:text-teal-300"
                aria-hidden="true"
              />
              Images process locally on your device
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-gold" aria-hidden="true" />
              No sign-up required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-violet" aria-hidden="true" />
              Mobile, tablet &amp; desktop ready
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* 00 // LAUNCHED & WORKING */}
        <section aria-labelledby="live-studio-heading" className="mb-14">
          <div className="space-y-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-600 dark:text-teal-300">
                  00 // LAUNCHED &amp; WORKING
                </span>
                <h2
                  id="live-studio-heading"
                  className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                >
                  Live Studio Tools
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-muted">
                  Ready right now—click any tool below to process images or
                  design thumbnails directly in your browser.
                </p>
              </div>
              <span className="font-mono text-xs text-muted">
                {liveTools.length} tools live
              </span>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-border-subtle via-gold/30 to-transparent" />
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {liveTools.map((tool, i) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="studio-card group relative flex flex-col justify-between gap-5 rounded-3xl border border-gold/30 bg-surface p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-gold/70 hover:shadow-xl"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/35 bg-amber-500/10 text-gold">
                        <ToolIcon name={tool.iconName} className="h-6 w-6" />
                      </span>
                      <div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-700 dark:text-teal-300">
                          <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                          LIVE TOOL • 0{i + 1}
                        </span>
                        <h3 className="mt-0.5 font-display text-xl font-extrabold text-foreground transition-colors group-hover:text-gold">
                          {tool.name}
                        </h3>
                      </div>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/40 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-gold transition-colors group-hover:bg-amber-400 group-hover:text-slate-950">
                      Launch
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {tool.shortDescription}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-border-subtle/70 pt-4">
                  {tool.highlights.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-muted/70 px-2.5 py-1 font-mono text-[11px] text-foreground"
                    >
                      <CheckCircle2
                        className="h-3 w-3 text-teal-600 dark:text-teal-300"
                        aria-hidden="true"
                      />
                      {feat}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 01 // FULL SEARCHABLE DIRECTORY */}
        <section aria-labelledby="all-tools-heading">
          <div className="space-y-3">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
                  01 // COMPLETE TOOLKIT
                </span>
                <h2
                  id="all-tools-heading"
                  className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
                >
                  All Tools Directory
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Filter across YouTube Creator, Image, and AI Creation tools.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 font-mono text-xs">
                <Link href="/youtube-tools" className="text-gold hover:underline">
                  YouTube Hub
                </Link>
                <Link href="/image-tools" className="text-gold hover:underline">
                  Image Hub
                </Link>
                <Link href="/ai-tools" className="text-gold hover:underline">
                  AI Hub
                </Link>
              </div>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-border-subtle via-gold/30 to-transparent" />
          </div>

          <Suspense
            fallback={
              <div className="mt-6 rounded-2xl border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
                Loading tools directory...
              </div>
            }
          >
            <ToolsDirectoryGrid onPreview={setPreviewTool} />
          </Suspense>
        </section>

        <AdSlot variant="leaderboard" className="my-12" />

        {/* 02 // EXPANSION ROADMAP */}
        <section
          id="future-tools"
          aria-labelledby="future-tools-heading"
          className="scroll-mt-24 rounded-3xl border border-border-subtle bg-surface p-6 sm:p-8"
        >
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">
            02 // MODULAR EXPANSION
          </span>
          <h2
            id="future-tools-heading"
            className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground"
          >
            Planned Categories
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Upcoming categories ready to plug into the same architecture after
            the core YouTube, Image, and AI launch.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {UPCOMING_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="studio-card rounded-2xl border border-border-subtle bg-surface-muted/40 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={category.accentClass}>
                    <ToolIcon name={category.iconName} className="h-5 w-5" />
                  </span>
                  <span className="rounded-full border border-border-subtle bg-surface px-2 py-0.5 font-mono text-[10px] text-muted">
                    Phase {category.launchPhase}+
                  </span>
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-foreground">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {category.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ToolPreviewModal
        tool={previewTool}
        onClose={() => setPreviewTool(null)}
      />
    </>
  );
}
