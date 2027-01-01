import type { ReactNode } from "react";

interface EditorialPageShellProps {
  badge: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function EditorialPageShell({
  badge,
  title,
  subtitle,
  children,
}: EditorialPageShellProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <span className="inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
          {badge}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">{subtitle}</p>
      </div>
      <div className="mt-8 space-y-8 text-sm leading-7 text-muted sm:text-base">
        {children}
      </div>
    </div>
  );
}
