import type { Metadata } from "next";
import { CategoryHubPage } from "@/components/tools/CategoryHubPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Creation Tools — Text-to-Image, Captions & Content Ideas",
  description:
    "Explore AI text-to-image, social post creator, logo concept generator, caption writer, and writing assistant workflows.",
  path: "/ai-tools",
});

export default function AiToolsPage() {
  return (
    <CategoryHubPage
      categoryId="ai"
      longIntro="AI-powered tools engineered with secure server-side API keys, Cloudflare Turnstile protection, and transparent daily rate limits so free creator access stays fast and sustainable."
    />
  );
}
