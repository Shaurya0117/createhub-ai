import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageShell } from "@/components/tools/ToolPageShell";
import { ImageCompressorTool } from "@/components/tools/engines/ImageCompressorTool";
import { PassportPhotoTool } from "@/components/tools/engines/PassportPhotoTool";
import { SignatureResizerTool } from "@/components/tools/engines/SignatureResizerTool";
import { YouTubeThumbnailTool } from "@/components/tools/engines/YouTubeThumbnailTool";
import { TOOLS_REGISTRY } from "@/data/tools";
import { buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams(): Array<{ slug: string }> {
  return TOOLS_REGISTRY.filter((tool) => tool.status === "live").map(
    (tool) => ({
      slug: tool.slug,
    })
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS_REGISTRY.find(
    (t) => t.slug === slug && t.status === "live"
  );
  if (!tool) return {};

  return buildPageMetadata({
    title: tool.seoTitle,
    description: tool.seoDescription,
    path: `/tools/${tool.slug}`,
    keywords: tool.keywords,
  });
}

function renderToolEngine(slug: string) {
  switch (slug) {
    case "image-compressor":
      return <ImageCompressorTool />;
    case "passport-photo-maker":
      return <PassportPhotoTool />;
    case "signature-resizer":
      return <SignatureResizerTool />;
    case "youtube-thumbnail-maker":
      return <YouTubeThumbnailTool />;
    default:
      return null;
  }
}

export default async function ToolSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = TOOLS_REGISTRY.find(
    (t) => t.slug === slug && t.status === "live"
  );

  if (!tool) {
    notFound();
  }

  return <ToolPageShell tool={tool}>{renderToolEngine(tool.slug)}</ToolPageShell>;
}
