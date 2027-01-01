const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://createhubai.com"
).replace(/\/+$/, "");

export const siteConfig = {
  name: "CreateHub AI",
  tagline: "Create. Edit. Convert. Grow.",
  description:
    "All-in-one online creative toolkit with fast, privacy-first image tools, YouTube creator utilities, and AI-powered content generators.",
  url: siteUrl,
  basePath,
  contactEmail: "shaurya7185@gmail.com",
  secondaryEmail: "deepaak.shah2124@gmail.com",
  contactEmails: ["shaurya7185@gmail.com", "deepaak.shah2124@gmail.com"],
  contactPhone: "+977 981-6803918",
  contactPhoneHref: "+9779816803918",
  adsenseClientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "",
  defaultOgImage: `${siteUrl}/og-default.svg`,
  navLinks: [
    { label: "All Tools", href: "/tools" },
    { label: "Services", href: "/services" },
    { label: "YouTube", href: "/youtube-tools" },
    { label: "Image", href: "/image-tools" },
    { label: "AI Tools", href: "/ai-tools" },
    { label: "About", href: "/about" },
  ],
  legalLinks: [
    { label: "Services", href: "/services" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
  ],
} as const;
