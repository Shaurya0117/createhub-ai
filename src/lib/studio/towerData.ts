export type TowerStationId =
  | "about"
  | "services"
  | "work"
  | "journal"
  | "sayhi"
  | "contact";

export interface TowerStationSpec {
  id: TowerStationId;
  name: string;
  panelTitle: string;
  eyebrow: string;
  accentHex: string;
  inkHex: string;
  /** Angle around tower Y axis in radians; null for the 360-deg CONTACT US ring */
  panelAngle: number | null;
  tagline: string;
  summary: string;
  highlights: { label: string; value: string }[];
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export const NIGHTMAST_ASSETS = {
  moon: "https://uidiscovery.com/media/open/motion-assets/nightmast-3dstudio/moon.webp",
  cloudWisp:
    "https://uidiscovery.com/media/open/motion-assets/nightmast-3dstudio/cloud-wisp.webp",
  telescopeArt:
    "https://uidiscovery.com/media/open/motion-assets/nightmast-3dstudio/telescope-art.webp",
  pixelMoon:
    "https://uidiscovery.com/media/open/motion-assets/nightmast-3dstudio/pixel-moon.webp",
  skyStars:
    "https://uidiscovery.com/media/open/motion-assets/nightmast-3dstudio/sky-stars.webp",
} as const;

const STEP = (Math.PI * 2) / 5;

export const TOWER_STATIONS: TowerStationSpec[] = [
  {
    id: "about",
    name: "About Us",
    panelTitle: "About Us",
    eyebrow: "CH. 01 // ABOUT CREATEHUB STUDIO",
    accentHex: "#C6E86A",
    inkHex: "#1E3A1E",
    panelAngle: 0,
    tagline: "Built for fast, private creative utility without forced uploads.",
    summary:
      "CreateHub AI combines clean browser-local image workflows, YouTube creator utilities, and carefully protected AI tools so students, creators, and teams get results without misleading download buttons or paywalls.",
    highlights: [
      { label: "Image Privacy", value: "100% Browser Local" },
      { label: "Cost Model", value: "Free · Ad Supported" },
      { label: "Target Stack", value: "Static Edge + Workers" },
    ],
    primaryCta: { label: "Read Full About Page", href: "/about" },
    secondaryCta: { label: "Privacy Policy", href: "/privacy-policy" },
  },
  {
    id: "services",
    name: "Services",
    panelTitle: "Services",
    eyebrow: "CH. 02 // PLATFORM SERVICES",
    accentHex: "#9EE3DA",
    inkHex: "#173332",
    panelAngle: -STEP * 1,
    tagline: "Things we build — from instant canvas exporters to Edge AI.",
    summary:
      "Three modular studio capabilities built under one roof: local client-side image compression and official photo layouts, 1280x720 YouTube thumbnail packaging, and rate-limited generative workflows.",
    highlights: [
      { label: "Suite 01", value: "Browser Image Craft" },
      { label: "Suite 02", value: "YouTube Packaging" },
      { label: "Suite 03", value: "Edge AI (Phases 5-6)" },
    ],
    primaryCta: { label: "Open Services Studio", href: "/services" },
    secondaryCta: { label: "Browse All Tools", href: "/tools" },
  },
  {
    id: "work",
    name: "Work",
    panelTitle: "Work",
    eyebrow: "CH. 03 // LIVE STUDIO TOOLS",
    accentHex: "#F5C84A",
    inkHex: "#30220A",
    panelAngle: -STEP * 2,
    tagline: "Four production browser tools live today, 20 more on the launch grid.",
    summary:
      "Every shipped tool includes real interactive sample inputs, EXIF-stripping Canvas exports, instant file size comparison, and full documentation specs.",
    highlights: [
      { label: "Image Compressor", value: "Target KB + WebP" },
      { label: "Passport Maker", value: "Nepal / India / US A4" },
      { label: "Thumbnail Studio", value: "1280x720 Live Feed" },
    ],
    primaryCta: { label: "Launch Live Tools", href: "/tools" },
    secondaryCta: { label: "Try Thumbnail Maker", href: "/tools/youtube-thumbnail-maker" },
  },
  {
    id: "journal",
    name: "Journal",
    panelTitle: "Journal",
    eyebrow: "CH. 04 // BUILD LOG & ROADMAP",
    accentHex: "#C8B4FF",
    inkHex: "#241942",
    panelAngle: -STEP * 3,
    tagline: "Incremental release architecture across Phases 1 to 8.",
    summary:
      "Architecture, design system, search & navigation, and four flagship browser utilities are live. Next milestones add image crop/conversion/PDF export followed by Turnstile-protected Edge AI.",
    highlights: [
      { label: "Phases 1-2", value: "Live & Exported" },
      { label: "Phases 3-4", value: "Image & YT Expansion" },
      { label: "Phases 5-8", value: "Edge AI & Launch" },
    ],
    primaryCta: { label: "View Expansion Roadmap", href: "/tools#future-tools" },
    secondaryCta: { label: "AI Hub Preview", href: "/ai-tools" },
  },
  {
    id: "sayhi",
    name: "Say hi",
    panelTitle: "Say hi",
    eyebrow: "CH. 05 // COMMUNITY & TRUST",
    accentHex: "#FF9AD5",
    inkHex: "#3C132D",
    panelAngle: -STEP * 4,
    tagline: "No account required to create. Sign in only when you want profiles.",
    summary:
      "Your images stay inside device RAM and disappear when you close the tab. Check our clear Terms of Service and Privacy Policy, or test Creator Login anytime.",
    highlights: [
      { label: "Sign-up Lock", value: "Never Required" },
      { label: "Metadata", value: "Auto-Stripped EXIF" },
      { label: "Creator Account", value: "Local Session Ready" },
    ],
    primaryCta: { label: "Creator Login", href: "/login" },
    secondaryCta: { label: "Terms of Service", href: "/terms-of-service" },
  },
  {
    id: "contact",
    name: "Contact",
    panelTitle: "CONTACT US",
    eyebrow: "CH. 06 // DIRECT SIGNAL",
    accentHex: "#FF5A2E",
    inkHex: "#3A0F12",
    panelAngle: null,
    tagline: "Feature requests, bug reports, sponsorships, or legal notes.",
    summary:
      "Need a specific exam photo size preset, a new file converter, or help with CreateHub AI? Reach our team directly by email or phone anytime.",
    highlights: [
      { label: "Primary Email", value: "shaurya7185@gmail.com" },
      { label: "Team Email", value: "deepaak.shah2124@gmail.com" },
      { label: "Phone (Nepal)", value: "+977 981-6803918" },
    ],
    primaryCta: { label: "Open Contact Form", href: "/contact" },
    secondaryCta: { label: "About CreateHub AI", href: "/about" },
  },
];
