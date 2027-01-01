import type { Metadata } from "next";
import { ToolsHubView } from "@/components/tools/ToolsHubView";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `Online Tools Studio — ${siteConfig.name}`,
  description:
    "Search and launch CreateHub AI's browser-local Image Tools, YouTube Thumbnail Maker, Passport Photo Maker, Signature Resizer, and AI tools.",
  path: "/tools",
});

export default function AllToolsPage() {
  return <ToolsHubView />;
}
