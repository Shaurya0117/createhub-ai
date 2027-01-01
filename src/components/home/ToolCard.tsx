"use client";

import { ArrowUpRight, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { getCategoryById } from "@/data/categories";
import type { ToolItem } from "@/types/tools";

interface ToolCardProps {
  tool: ToolItem;
  onPreview?: (tool: ToolItem) => void;
}

export function ToolCard({ tool, onPreview }: ToolCardProps) {
  const category = getCategoryById(tool.category);
  const isLive = tool.status === "live";

  const content = (
    <div className="flex h-full flex-col justify-between gap-5">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
              isLive
                ? "border-gold/35 bg-amber-500/10 text-gold dark:bg-amber-400/10"
                : "border-border-subtle bg-surface-muted/70 text-muted group-hover:border-gold/30 group-hover:text-gold"
            }`}
          >
            <ToolIcon name={tool.iconName} className="h-5 w-5" />
          </div>

          <div className="flex items-center gap-2">
            {category && (
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
                {category.shortName}
              </span>
            )}
            <span
              title={
                tool.processingMode === "client"
                  ? "100% browser-local privacy"
                  : "AI-powered workflow"
              }
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border-subtle bg-surface-muted/80 text-muted"
            >
              {tool.processingMode === "client" ? (
                <Lock className="h-3 w-3 text-teal-600 dark:text-teal-300" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3 w-3 text-violet" aria-hidden="true" />
              )}
            </span>
          </div>
        </div>

        <h3 className="mt-4 font-display text-lg font-extrabold tracking-tight text-foreground transition-colors group-hover:text-gold">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {tool.shortDescription}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-border-subtle/80 pt-3.5 text-xs">
        {isLive ? (
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-wide text-teal-700 dark:text-teal-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-500" />
            </span>
            READY NOW
          </span>
        ) : (
          <span className="font-mono text-[11px] text-muted">
            PHASE {tool.launchPhase}
          </span>
        )}

        <span
          className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            isLive
              ? "rounded-full border border-gold/40 bg-amber-500/10 px-2.5 py-1 text-gold group-hover:bg-amber-400 group-hover:text-slate-950"
              : "text-muted group-hover:text-foreground"
          }`}
        >
          {isLive ? "Open Tool" : "Specs"}
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </div>
  );

  const cardClasses = `studio-card group relative flex h-full w-full flex-col rounded-2xl border p-5 text-left transition-all ${
    isLive
      ? "border-gold/30 bg-surface shadow-sm hover:-translate-y-1 hover:border-gold/65 hover:shadow-lg"
      : "border-border-subtle bg-surface/70 opacity-90 hover:-translate-y-0.5 hover:border-gold/25 hover:bg-surface hover:opacity-100"
  } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`;

  if (isLive) {
    return (
      <Link href={`/tools/${tool.slug}`} className={cardClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onPreview?.(tool)}
      className={cardClasses}
    >
      {content}
    </button>
  );
}
