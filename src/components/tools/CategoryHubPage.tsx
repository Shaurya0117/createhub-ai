import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { CategoryHubClient } from "@/components/tools/CategoryHubClient";
import { getCategoryById } from "@/data/categories";
import type { ToolCategoryId } from "@/types/tools";

export function CategoryHubPage({
  categoryId,
  longIntro,
}: {
  categoryId: ToolCategoryId;
  longIntro: string;
}) {
  const category = getCategoryById(categoryId);
  if (!category) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-xs text-muted"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/tools" className="hover:text-foreground">
          Tools
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{category.name}</span>
      </nav>

      <header className="mt-5 border-b border-border-subtle pb-7">
        <div className="flex items-center gap-3">
          <span
            className={`flex h-11 w-11 items-center justify-center rounded-xl border border-border-subtle bg-surface ${category.accentClass}`}
          >
            <ToolIcon name={category.iconName} className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {category.name}
            </h1>
          </div>
        </div>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">
          {longIntro}
        </p>
      </header>

      <CategoryHubClient categoryId={categoryId} />

      <AdSlot variant="leaderboard" className="mt-10" />
    </div>
  );
}
