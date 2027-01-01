import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
}

export function BrandLogo({ href = "/", compact = false }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      aria-label="CreateHub AI Home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-teal-500 text-white shadow-sm">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L19.5 7.3V16.7L12 21L4.5 16.7V7.3L12 3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M12 7.5L13.4 10.6L16.5 12L13.4 13.4L12 16.5L10.6 13.4L7.5 12L10.6 10.6L12 7.5Z"
            fill="currentColor"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex items-center gap-1.5">
          <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
            CreateHub
          </span>
          <span className="rounded-md border border-gold/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-gold">
            AI
          </span>
        </span>
      )}
    </Link>
  );
}
