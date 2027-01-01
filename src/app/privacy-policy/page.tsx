import type { Metadata } from "next";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy Policy for CreateHub AI explaining browser-side image processing, AI tool handling, cookies, and Google AdSense disclosures.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <EditorialPageShell
      badge="Legal"
      title="Privacy Policy"
      subtitle={`Effective Date: December 2026 • Applies to ${siteConfig.name}`}
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          1. Local Browser-Side Processing
        </h2>
        <p>
          Client-side utilities on {siteConfig.name} (such as image compression,
          resizing, format conversion, passport photo sheets, signature
          resizing, and canvas thumbnail editing) run directly inside your web
          browser. Files selected for these tools remain on your device and are
          not uploaded to or stored on our servers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          2. AI-Powered Tools & Security
        </h2>
        <p>
          When you explicitly submit prompts to server-backed AI tools, your
          input text is transmitted securely over HTTPS to our edge API gateway
          and forwarded to configured AI inference providers solely to generate
          your requested output. Please avoid entering sensitive personal,
          financial, or government ID numbers into AI prompts.
        </p>
        <p>
          To prevent automated abuse and control API costs, we may temporarily
          process IP-derived rate-limit counters and bot-verification signals
          (such as Cloudflare Turnstile).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">
          3. Cookies & Display Advertising (Google AdSense)
        </h2>
        <p>
          {siteConfig.name} uses essential browser storage (such as saving your
          light/dark theme preference) and plans to display third-party
          advertisements via Google AdSense.
        </p>
        <p>
          Third-party vendors, including Google, use cookies to serve ads based
          on a user&apos;s prior visits to this website or other websites.
          Google&apos;s use of advertising cookies enables it and its partners to
          serve ads based on visits to your sites and/or other sites on the
          Internet. Users may opt out of personalized advertising by visiting{" "}
          <a
            href="https://www.google.com/settings/ads"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-brand underline"
          >
            Google Ads Settings
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">4. Contact</h2>
        <p>
          For privacy questions or removal requests, contact{" "}
          <a
            href={`mailto:${siteConfig.contactEmail}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.contactEmail}
          </a>
          ,{" "}
          <a
            href={`mailto:${siteConfig.secondaryEmail}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.secondaryEmail}
          </a>
          , or{" "}
          <a
            href={`tel:${siteConfig.contactPhoneHref}`}
            className="font-medium text-brand underline"
          >
            {siteConfig.contactPhone}
          </a>
          .
        </p>
      </section>
    </EditorialPageShell>
  );
}
