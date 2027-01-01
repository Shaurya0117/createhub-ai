import { ArrowUpRight, ChevronRight, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/ads/AdSlot";
import { ToolIcon } from "@/components/icons/ToolIcon";
import { siteConfig } from "@/config/site";
import { getCategoryById } from "@/data/categories";
import { TOOL_DOCS } from "@/data/tool-docs";
import { TOOLS_REGISTRY } from "@/data/tools";
import type { ToolItem } from "@/types/tools";

interface ToolPageShellProps {
  tool: ToolItem;
  children: ReactNode;
}

export function ToolPageShell({ tool, children }: ToolPageShellProps) {
  const category = getCategoryById(tool.category);
  const docs = TOOL_DOCS[tool.slug];

  const relatedTools = TOOLS_REGISTRY.filter(
    (item) =>
      item.slug !== tool.slug &&
      (item.category === tool.category ||
        tool.relatedSlugs?.includes(item.slug))
  ).slice(0, 4);

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: tool.name,
    description: tool.seoDescription,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (Web Browser)",
    url: `${siteConfig.url}/tools/${tool.slug}`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  const faqJsonLd =
    docs && docs.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: docs.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted"
      >
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/tools" className="hover:text-foreground">
          Tools
        </Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href={`/${category.slug}`} className="hover:text-foreground">
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{tool.name}</span>
      </nav>

      {/* Tool Hero Header */}
      <header className="mt-5 flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${category.badgeClass}`}
              >
                {category.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-muted">
              {tool.processingMode === "client" ? (
                <>
                  <Lock
                    className="h-3 w-3 text-teal-600 dark:text-teal-400"
                    aria-hidden="true"
                  />
                  100% Browser-Local
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 text-brand" aria-hidden="true" />
                  {tool.processingMode === "hybrid"
                    ? "Local Canvas + Feed Preview"
                    : "AI Powered"}
                </>
              )}
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {tool.name}
          </h1>
          <p className="mt-2 text-base leading-relaxed text-muted">
            {tool.shortDescription}
          </p>
        </div>

        <Link
          href="/tools"
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand md:self-auto"
        >
          Browse all tools
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </header>

      {/* Interactive Workspace */}
      <section aria-label={`${tool.name} workspace`} className="mt-6">
        {children}
      </section>

      {/* In-content Ad Slot cleanly separated below tool workspace */}
      <AdSlot variant="in-content" className="my-10" />

      {/* Editorial Guide, Specs, Examples & FAQs (prevents thin-content rejections) */}
      {docs && (
        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="space-y-3">
              <h2 className="text-2xl font-bold text-foreground">
                About the {tool.name}
              </h2>
              <p className="text-sm leading-7 text-muted sm:text-base">
                {docs.intro}
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">
                How to Use Step-by-Step
              </h2>
              <ol className="space-y-3">
                {docs.steps.map((step, i) => (
                  <li
                    key={step}
                    className="flex gap-3 rounded-xl border border-border-subtle bg-surface p-4 text-sm leading-relaxed text-foreground"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-soft font-mono text-xs font-bold text-brand">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">
                Practical Examples
              </h2>
              <ul className="space-y-2.5 text-sm leading-relaxed text-muted">
                {docs.examples.map((ex) => (
                  <li
                    key={ex}
                    className="rounded-xl border border-border-subtle bg-surface-muted/40 p-4"
                  >
                    {ex}
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold text-foreground">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {docs.faqs.map((faq) => (
                  <details
                    key={faq.question}
                    className="group rounded-xl border border-border-subtle bg-surface p-4"
                  >
                    <summary className="cursor-pointer list-none font-semibold text-foreground">
                      {faq.question}
                    </summary>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">
                Specifications
              </h2>
              <dl className="mt-4 divide-y divide-border-subtle text-sm">
                {docs.specs.map((spec) => (
                  <div key={spec.label} className="py-3">
                    <dt className="text-xs font-medium text-muted">
                      {spec.label}
                    </dt>
                    <dd className="mt-0.5 font-medium text-foreground">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <AdSlot variant="sidebar" className="my-0" />
          </aside>
        </div>
      )}

      {/* Related Tools Internal Linking */}
      <section
        aria-labelledby="related-tools-heading"
        className="mt-14 border-t border-border-subtle pt-10"
      >
        <h2
          id="related-tools-heading"
          className="text-xl font-bold text-foreground"
        >
          Related Tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {relatedTools.map((rel) => {
            const isLive = rel.status === "live";
            const href = isLive
              ? `/tools/${rel.slug}`
              : `/tools?q=${encodeURIComponent(rel.name)}`;
            return (
              <Link
                key={rel.slug}
                href={href}
                className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-4 transition-colors hover:border-brand/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <ToolIcon name={rel.iconName} className="h-4 w-4" />
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        isLive
                          ? "bg-teal-500/15 text-teal-600 dark:text-teal-300"
                          : "bg-surface-muted text-muted"
                      }`}
                    >
                      {isLive ? "Live" : `Phase ${rel.launchPhase}`}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-foreground group-hover:text-brand">
                    {rel.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {rel.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
