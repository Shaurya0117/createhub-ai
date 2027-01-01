import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `Sign In — ${siteConfig.name}`,
  description:
    "Sign in or create a CreateHub AI creator profile to access your tools studio workspace.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-[calc(100svh-140px)] items-center justify-center overflow-hidden px-4 py-12 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-64 w-[520px] -translate-x-1/2 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div className="relative w-full max-w-md space-y-6">
        <div className="text-center">
          <span className="inline-flex rounded-full border border-gold/35 bg-surface px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-gold">
            Creator Account
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Welcome to {siteConfig.name}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to personalize your creative workspace and upcoming AI quota
            preferences.
          </p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}
