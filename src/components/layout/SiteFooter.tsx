import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { siteConfig } from "@/config/site";
import { ACTIVE_CATEGORIES, UPCOMING_CATEGORIES } from "@/data/categories";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border-subtle bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm font-medium text-foreground">
              {siteConfig.tagline}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Fast, browser-first creative tools for images, YouTube creators,
              and AI content workflows. Privacy-focused with no forced sign-up.
            </p>
            <div className="space-y-1 pt-1 text-xs text-muted">
              <p>
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="transition-colors hover:text-foreground"
                >
                  {siteConfig.contactEmail}
                </a>{" "}
                ·{" "}
                <a
                  href={`mailto:${siteConfig.secondaryEmail}`}
                  className="transition-colors hover:text-foreground"
                >
                  {siteConfig.secondaryEmail}
                </a>
              </p>
              <p>
                <a
                  href={`tel:${siteConfig.contactPhoneHref}`}
                  className="font-mono transition-colors hover:text-foreground"
                >
                  {siteConfig.contactPhone}
                </a>
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Core Toolkits
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/tools"
                  className="text-muted transition-colors hover:text-foreground"
                >
                  All Tools Directory
                </Link>
              </li>
              {ACTIVE_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/${category.slug}`}
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Planned Expansion
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {UPCOMING_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    href="/tools#future-tools"
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Platform &amp; Account
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#studio-details"
                  className="text-muted transition-colors hover:text-foreground"
                >
                  3D Studio Details Tower
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-muted transition-colors hover:text-foreground"
                >
                  Sign In / Account
                </Link>
              </li>
              {siteConfig.legalLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {year} {siteConfig.name}. Built for creators and everyday utility.
          </p>
          <p>
            Image tools process locally in your browser. AI tools use secured
            rate-limited endpoints.
          </p>
        </div>
      </div>
    </footer>
  );
}
