"use client";

import { ArrowRight, Search, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { ACTIVE_CATEGORIES, getCategoryById } from "@/data/categories";
import { TOOLS_REGISTRY, searchTools } from "@/data/tools";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo(() => {
    const list = query.trim()
      ? searchTools(query)
      : [...TOOLS_REGISTRY].sort((a, b) => {
          if (a.status !== b.status) return a.status === "live" ? -1 : 1;
          return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
        });
    return list.slice(0, 8);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((prev) =>
          items.length === 0 ? 0 : (prev + 1) % items.length
        );
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((prev) =>
          items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
        );
      } else if (event.key === "Enter" && items[activeIndex]) {
        event.preventDefault();
        const chosen = items[activeIndex];
        onClose();
        if (chosen.status === "live") {
          router.push(`/tools/${chosen.slug}`);
        } else {
          router.push(`/tools?q=${encodeURIComponent(chosen.name)}`);
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, items, activeIndex, onClose, router]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/65 px-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quick tool search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search tools, formats, or tasks (e.g., thumbnail, passport, 20kb)..."
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command search"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle bg-surface-muted/40 px-4 py-2 text-xs">
          <span className="text-muted">Hubs:</span>
          {ACTIVE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onClose();
                router.push(`/${cat.slug}`);
              }}
              className="rounded-md border border-border-subtle bg-surface px-2 py-0.5 font-medium text-foreground transition-colors hover:border-brand/50 hover:text-brand"
            >
              {cat.shortName}
            </button>
          ))}
        </div>

        <ul className="max-h-80 divide-y divide-border-subtle overflow-y-auto">
          {items.length > 0 ? (
            items.map((tool, index) => {
              const cat = getCategoryById(tool.category);
              const isSelected = index === activeIndex;
              const isLive = tool.status === "live";

              return (
                <li key={tool.slug}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      onClose();
                      if (isLive) {
                        router.push(`/tools/${tool.slug}`);
                      } else {
                        router.push(`/tools?q=${encodeURIComponent(tool.name)}`);
                      }
                    }}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                      isSelected ? "bg-brand-soft/70" : "hover:bg-surface-muted/60"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-brand">
                        <ToolIcon name={tool.iconName} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-foreground">
                            {tool.name}
                          </span>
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
                          {cat?.shortName} • {tool.shortDescription}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-muted"
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-4 py-8 text-center text-sm text-muted">
              <Sparkles className="mx-auto mb-2 h-5 w-5 text-brand" aria-hidden="true" />
              No tools matched &ldquo;{query}&rdquo;.
            </li>
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-border-subtle bg-surface-muted/40 px-4 py-2 text-[11px] text-muted">
          <span>↑↓ Navigate • Enter Open • Esc Close</span>
          <span className="font-mono">Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
}
