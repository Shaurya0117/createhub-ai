import type { Metadata } from "next";
import { CategoryHubPage } from "@/components/tools/CategoryHubPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "YouTube Creator Tools — Thumbnails, Titles & Video Packaging",
  description:
    "Design 1280x720 YouTube thumbnails with mobile feed previews, plus YouTube title, description, tag, and banner tools.",
  path: "/youtube-tools",
});

export default function YouTubeToolsPage() {
  return (
    <CategoryHubPage
      categoryId="youtube"
      longIntro="Everything YouTube creators need to package videos for higher click-through rates—from a 1280×720 Thumbnail Maker with simulated mobile feed previews to SEO-ready titles, descriptions, tags, and 2560×1440 channel banners."
    />
  );
}
