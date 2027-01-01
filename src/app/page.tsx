import type { Metadata } from "next";
import { HomeShowcase } from "@/components/home/HomeShowcase";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: `${siteConfig.name} — Free Online Image, YouTube & AI Tools`,
  description: siteConfig.description,
  path: "/",
  keywords: [
    "CreateHub AI",
    "online creative tools",
    "youtube thumbnail maker",
    "image compressor",
    "passport size photo maker",
    "ai content tools",
  ],
});

export default function HomePage() {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationJsonLd),
        }}
      />
      <HomeShowcase />
    </>
  );
}
