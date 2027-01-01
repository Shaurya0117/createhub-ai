import type { Metadata } from "next";
import { CategoryHubPage } from "@/components/tools/CategoryHubPage";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Browser-Side Image Tools — Compress, Resize, Passport & Signature",
  description:
    "Compress JPG/PNG/WebP images, create printable passport photos, resize signatures under strict KB limits, and convert formats privately in your browser.",
  path: "/image-tools",
});

export default function ImageToolsPage() {
  return (
    <CategoryHubPage
      categoryId="image"
      longIntro="Privacy-first image utilities that run directly inside your web browser. Compress images to exact KB limits, create official Nepal, India, US, UK, and Schengen passport sheets, clean signatures, and convert formats without uploading files."
    />
  );
}
