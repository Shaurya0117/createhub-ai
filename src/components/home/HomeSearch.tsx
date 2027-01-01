"use client";

import { ArrowRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { getCategoryById } from "@/data/categories";
import { searchTools } from "@/data/tools";
import type { ToolItem } from "@/types/tools";

const QUICK_PROMPTS = [
  "Compress image",
  "YouTube thumbnail",
  "Passport photo",
  "Signature 20KB",
  "AI image",
];

interface HomeSearchProps {
  onSelectTool: (tool: ToolItem) => void;
}

export function HomeSearch({ onSelectTool }: HomeSearchProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    return [...searchTools(query)]
      .sort((a, b) => (a.status === b.status ? 0 : a.status === "live" ? -1 : 1))
      .slice(0, 6);
  }, [query]);

  useEffect(() => {
    const handleSlashShortcut = (event: KeyboardEvent) => {
      if (
        event.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleSlashShortcut);
    return () => window.removeEventListener("keydown", handleSlashShortcut);
  }, []);

  return (
    <div id="hero-search" className="mx-auto mt-8 w-full max-w-2xl">
      <div className="relative rounded-2xl bg-gradient-to-r from-brand/25 via-violet/20 to-brand/25 p-[1px] shadow-md">
        <div className="relative rounded-2xl bg-surface">
          <label htmlFor="tool-search-input" className="sr-only">
            What do you want to create today?
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-brand"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id="tool-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What do you want to create today? (e.g., thumbnail, passport, 20kb)"
            autoComplete="off"
            className="h-14 w-full rounded-2xl bg-transparent pr-20 pl-12 text-sm text-foreground placeholder:text-muted focus:ring-2 focus:ring-brand/30 focus:outline-none sm:text-base"
          />

          <div className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center gap-1.5">
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <kbd className="hidden rounded-md border border-border-subtle bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-muted sm:inline-block">
                /
              </kbd>
            )}
          </div>
        </div>

        {query.trim().length > 0 && (
          <div
            role="region"
            aria-label="Tool search results"
            className="absolute right-0 left-0 z-30 mt-2 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl"
          >
            {results.length > 0 ? (
              <ul className="divide-y divide-border-subtle">
                {results.map((tool) => {
                  const category = getCategoryById(tool.category);
                  const isLive = tool.status === "live";
                  const inner = (
                    <div className="flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted/80">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                          <ToolIcon name={tool.iconName} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-foreground">
                              {tool.name}
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                isLive
                                  ? "bg-teal-500/15 text-teal-600 dark:text-teal-300"
                                  : "bg-surface-muted text-muted"
                              }`}
                            >
                              {isLive ? "Live" : `Phase ${tool.launchPhase}`}
                            </span>
                          </div>
                          <p className="truncate text-xs text-muted">
                            {category?.shortName} • {tool.shortDescription}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-muted"
                        aria-hidden="true"
                      />
                    </div>
                  );

                  return (
                    <li key={tool.slug}>
                      {isLive ? (
                        <Link href={`/tools/${tool.slug}`}>{inner}</Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectTool(tool)}
                          className="w-full"
                        >
                          {inner}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="px-4 py-5 text-center text-sm text-muted">
                No matching tools found for &ldquo;{query}&rdquo;. Try{" "}
                <span className="font-medium text-foreground">compress</span>,{" "}
                <span className="font-medium text-foreground">thumbnail</span>, or{" "}
                <span className="font-medium text-foreground">passport</span>.
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
          Try:
        </span>
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setQuery(chip)}
            className="rounded-full border border-border-subtle bg-surface/80 px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:border-brand/50 hover:text-foreground"
          >
            {chip}
          </button>
        ))}
      </div>
    </div>
  );
}
