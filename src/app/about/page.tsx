import type { Metadata } from "next";
import Link from "next/link";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About CreateHub AI",
  description:
    "Learn about CreateHub AI, our privacy-first browser architecture, and our mission to provide fast free creative tools.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <EditorialPageShell
      badge="About Us"
      title={`About ${siteConfig.name}`}
      subtitle={`${siteConfig.tagline} — An all-in-one online creative toolkit built to solve everyday image, YouTube, and content creation tasks cleanly.`}
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">Our Mission</h2>
        <p>
          Most online utility websites either lock simple downloads behind
          unexpected paywalls, clutter screens with deceptive buttons, or upload
          personal photos to remote servers unnecessarily. {siteConfig.name}{" "}
          was built as a fast, dependable alternative where creators, students,
          and everyday visitors can edit, convert, and create without friction.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          Privacy-First Tool Architecture
        </h2>
        <p>
          Whenever a task can run safely in your browser—such as compressing
          photos, creating passport-size print sheets, resizing signatures,
          converting formats, or designing 1280×720 YouTube thumbnails—we run
          the processing locally on your device. Your personal documents are not
          permanently stored on our servers.
        </p>
        <p>
          For generative AI features (such as text-to-image or AI writing
          helpers), requests pass through secured, rate-limited server
          endpoints so API keys remain protected and usage stays sustainable.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          How We Sustain Free Access
        </h2>
        <p>
          Core browser tools on {siteConfig.name} are free to use and supported
          by clearly separated, non-intrusive display advertising. We never use
          forced clicks or misleading download links.
        </p>
      </section>

      <div className="rounded-2xl border border-border-subtle bg-surface p-6">
        <h2 className="text-lg font-bold text-foreground">Get in Touch</h2>
        <p className="mt-2">
          Have a feature request, bug report, or partnership question? Visit our{" "}
          <Link href="/contact" className="font-medium text-brand underline">
            Contact page
          </Link>
          , email us at{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.contactEmail}
          </a>{" "}
          or{" "}
          <a
            href={`mailto:${siteConfig.secondaryEmail}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.secondaryEmail}
          </a>
          , or call{" "}
          <a
            href={`tel:${siteConfig.contactPhoneHref}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.contactPhone}
          </a>
          .
        </p>
      </div>
    </EditorialPageShell>
  );
}
