import { Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { EditorialPageShell } from "@/components/layout/EditorialPageShell";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact CreateHub AI",
  description:
    "Contact the CreateHub AI team for tool requests, bug reports, or privacy and advertising inquiries.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <EditorialPageShell
      badge="Contact"
      title={`Contact ${siteConfig.name}`}
      subtitle="Questions, bug reports, or new tool suggestions? Reach our team directly below."
    >
      <ContactForm />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-subtle bg-surface-muted/60 p-5 text-sm">
          <p className="inline-flex items-center gap-2 font-semibold text-foreground">
            <Mail className="h-4 w-4 text-brand" aria-hidden="true" />
            Direct Email Support
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {siteConfig.contactEmails.map((email) => (
              <li key={email}>
                <a
                  href={`mailto:${email}`}
                  className="font-medium break-all text-brand underline"
                >
                  {email}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface-muted/60 p-5 text-sm">
          <p className="inline-flex items-center gap-2 font-semibold text-foreground">
            <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
            Direct Phone / WhatsApp
          </p>
          <p className="mt-2.5">
            <a
              href={`tel:${siteConfig.contactPhoneHref}`}
              className="font-mono text-sm font-semibold text-foreground underline decoration-gold/60 underline-offset-4 hover:text-gold"
            >
              {siteConfig.contactPhone}
            </a>
          </p>
          <p className="mt-2 text-xs text-muted">
            Nepal-based support desk for studio inquiries, tool presets, and
            partnerships.
          </p>
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted">
        Please do not email confidential ID photos or personal documents—our
        image tools run locally inside your browser so you never have to share
        private files.
      </p>
    </EditorialPageShell>
  );
}
