"use client";

import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/components/auth/AuthProvider";

type AuthMode = "signin" | "signup";

export function LoginForm() {
  const router = useRouter();
  const { user, signIn, signOut } = useAuth();

  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <div className="studio-card rounded-3xl border border-gold/35 bg-surface p-7 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-amber-500/10 font-display text-lg font-extrabold text-gold">
            {user.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Signed In
            </span>
            <h2 className="font-display text-xl font-extrabold text-foreground">
              Welcome back, {user.name}
            </h2>
          </div>
        </div>

        <p className="mt-4 rounded-xl border border-border-subtle bg-surface-muted/50 px-4 py-3 font-mono text-xs text-muted">
          Active session: <span className="text-foreground">{user.email}</span>
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/tools"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Go to Tools Studio
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-muted/70 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-rose-500/50 hover:text-rose-500"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes("@") || trimmedEmail.length < 5) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }

    setError(null);
    const derivedName =
      name.trim() || trimmedEmail.split("@")[0].replace(/[._-]+/g, " ");
    signIn({ name: derivedName, email: trimmedEmail });
    router.push("/tools");
  };

  const handleDemoSignIn = () => {
    signIn({ name: "Creator Studio", email: "creator@createhubai.com" });
    router.push("/tools");
  };

  return (
    <div className="studio-card rounded-3xl border border-border-subtle bg-surface p-6 shadow-xl sm:p-8">
      {/* Mode Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-border-subtle bg-surface-muted/60 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("signin");
            setError(null);
          }}
          className={`rounded-lg py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            mode === "signin"
              ? "bg-surface text-foreground shadow-xs"
              : "text-muted hover:text-foreground"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("signup");
            setError(null);
          }}
          className={`rounded-lg py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
            mode === "signup"
              ? "bg-surface text-foreground shadow-xs"
              : "text-muted hover:text-foreground"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "signup" && (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Full Name
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Shrestha"
                className="h-11 w-full rounded-xl border border-border-subtle bg-background pr-3.5 pl-10 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creator@example.com"
              className="h-11 w-full rounded-xl border border-border-subtle bg-background pr-3.5 pl-10 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="h-11 w-full rounded-xl border border-border-subtle bg-background pr-11 pl-10 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-300"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {mode === "signin" ? "Sign In to Studio" : "Create Creator Account"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border-subtle" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
          Quick Access
        </span>
        <div className="h-px flex-1 bg-border-subtle" />
      </div>

      <button
        type="button"
        onClick={handleDemoSignIn}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-gold/40 bg-amber-500/10 px-4 text-sm font-semibold text-gold transition-colors hover:bg-amber-400 hover:text-slate-950"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        Continue with Demo Creator Profile
      </button>

      <p className="mt-5 text-center text-[11px] leading-relaxed text-muted">
        All browser image &amp; thumbnail tools remain free without an account.
        Sessions currently save locally in your browser until Phase 5 cloud
        sync launches.
      </p>
    </div>
  );
}
