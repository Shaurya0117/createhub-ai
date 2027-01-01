"use client";

import { CheckCircle2, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { siteConfig } from "@/config/site";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Feature Request");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const mailtoSubject = encodeURIComponent(`[CreateHub AI] ${subject}`);
    const mailtoBody = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    window.location.href = `mailto:${siteConfig.contactEmail}?cc=${encodeURIComponent(siteConfig.secondaryEmail)}&subject=${mailtoSubject}&body=${mailtoBody}`;
    setSubmitted(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-sm font-medium text-foreground"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Alex Sharma"
            className="mt-1.5 h-11 w-full rounded-xl border border-border-subtle bg-background px-3.5 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-sm font-medium text-foreground"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full rounded-xl border border-border-subtle bg-background px-3.5 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block text-sm font-medium text-foreground"
        >
          Topic
        </label>
        <select
          id="contact-subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="mt-1.5 h-11 w-full rounded-xl border border-border-subtle bg-background px-3.5 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
        >
          <option value="Feature Request">Tool / Feature Request</option>
          <option value="Bug Report">Bug Report</option>
          <option value="Privacy or Legal">Privacy or Legal Inquiry</option>
          <option value="General Question">General Question</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-sm font-medium text-foreground"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Tell us what tool you need or how we can help..."
          className="mt-1.5 w-full rounded-xl border border-border-subtle bg-background p-3.5 text-sm text-foreground focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          Open Email Draft
        </button>

        {submitted && (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-600 dark:text-teal-400">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Email client opened—or write directly to {siteConfig.contactEmail} / {siteConfig.secondaryEmail}.
          </p>
        )}
      </div>
    </form>
  );
}
