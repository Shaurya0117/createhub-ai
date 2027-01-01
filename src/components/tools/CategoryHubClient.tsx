"use client";

import { useState } from "react";
import { ToolCard } from "@/components/home/ToolCard";
import { ToolPreviewModal } from "@/components/home/ToolPreviewModal";
import { getToolsByCategory } from "@/data/tools";
import type { ToolCategoryId, ToolItem } from "@/types/tools";

export function CategoryHubClient({
  categoryId,
}: {
  categoryId: ToolCategoryId;
}) {
  const [previewTool, setPreviewTool] = useState<ToolItem | null>(null);
  const tools = [...getToolsByCategory(categoryId)].sort((a, b) =>
    a.status === b.status ? 0 : a.status === "live" ? -1 : 1
  );

  return (
    <>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard
            key={tool.slug}
            tool={tool}
            onPreview={setPreviewTool}
          />
        ))}
      </div>

      <ToolPreviewModal
        tool={previewTool}
        onClose={() => setPreviewTool(null)}
      />
    </>
  );
}
