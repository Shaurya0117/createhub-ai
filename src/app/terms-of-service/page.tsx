import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms of Service governing the use of CreateHub AI online image, YouTube creator, and AI tools.",
  path: "/terms-of-service",
});

export default function TermsOfServicePage() {
  return (
    <EditorialPageShell
      badge="Legal"
      title="Terms of Service"
      subtitle={`Effective Date: December 2026 • ${siteConfig.name}`}
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using {siteConfig.name}, you agree to follow these
          Terms of Service and all applicable laws. If you do not agree, please
          do not use the website.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          2. Acceptable Use & Fair Limits
        </h2>
        <p>
          You may use our tools for personal, educational, and commercial
          creative workflows. Automated scraping, bypassing rate limits,
          attempting denial-of-service attacks, or generating unlawful, harmful,
          or copyright-infringing content is prohibited. AI features enforce
          daily usage quotas to keep service reliable for everyone.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          3. Your Content & Outputs
        </h2>
        <p>
          You retain responsibility for all files, images, and text prompts you
          process through {siteConfig.name}, including verifying that passport or
          application outputs meet official portal specifications before
          submission.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          4. Service Warranty Disclaimer
        </h2>
        <p>
          Tools are provided &ldquo;as is&rdquo; without warranties of any kind.
          Always keep backups of original images and documents prior to editing
          or converting.
        </p>
      </section>
    </EditorialPageShell>
  );
}
