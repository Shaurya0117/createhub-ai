"use client";

import { CheckCircle2, Lock, Sparkles, X } from "lucide-react";
import { useEffect } from "react";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { getCategoryById } from "@/data/categories";
import type { ToolItem } from "@/types/tools";

interface ToolPreviewModalProps {
  tool: ToolItem | null;
  onClose: () => void;
}

export function ToolPreviewModal({ tool, onClose }: ToolPreviewModalProps) {
  useEffect(() => {
    if (!tool) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tool, onClose]);

  if (!tool) return null;

  const category = getCategoryById(tool.category);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tool-preview-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tool preview"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <ToolIcon name={tool.iconName} className="h-5 w-5" />
          </div>
          <div>
            {category && (
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {category.name}
              </span>
            )}
            <h2
              id="tool-preview-title"
              className="text-xl font-bold text-foreground"
            >
              {tool.name}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          {tool.shortDescription}
        </p>

        <div className="mt-5 rounded-xl border border-border-subtle bg-surface-muted/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
            Planned Capabilities
          </p>
          <ul className="mt-2.5 space-y-2">
            {tool.highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-2 text-sm text-foreground"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5">
            {tool.processingMode === "client" ? (
              <>
                <Lock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                Runs locally in browser (zero file storage)
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Secured rate-limited AI workflow
              </>
            )}
          </span>
          <span className="rounded-full bg-brand-soft px-2.5 py-1 font-mono font-semibold text-brand">
            Scheduled Phase {tool.launchPhase}
          </span>
        </div>
      </div>
    </div>
  );
}
