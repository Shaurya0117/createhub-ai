import type { ToolCategory, ToolCategoryId } from "@/types/tools";

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "youtube",
    name: "YouTube Creator Tools",
    shortName: "YouTube",
    slug: "youtube-tools",
    description:
      "Design 1280x720 thumbnails, preview mobile feeds, and generate CTR-focused titles, descriptions, tags, and channel assets.",
    iconName: "Video",
    accentClass: "text-rose-600 dark:text-rose-400",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
    status: "active",
    launchPhase: 4,
  },
  {
    id: "image",
    name: "Image Tools",
    shortName: "Image",
    slug: "image-tools",
    description:
      "Compress, resize, crop, convert formats, build passport photos, resize signatures, and export to PDF locally in your browser.",
    iconName: "Image",
    accentClass: "text-teal-600 dark:text-teal-400",
    badgeClass:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800/60",
    status: "active",
    launchPhase: 3,
  },
  {
    id: "ai",
    name: "AI Creation Tools",
    shortName: "AI Tools",
    slug: "ai-tools",
    description:
      "Generate images, social posts, captions, logo concepts, and writing drafts with rate-limited, privacy-aware AI endpoints.",
    iconName: "Sparkles",
    accentClass: "text-indigo-600 dark:text-indigo-400",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60",
    status: "active",
    launchPhase: 5,
  },
  {
    id: "pdf",
    name: "PDF Tools",
    shortName: "PDF",
    slug: "pdf-tools",
    description:
      "Merge, split, compress, rotate, extract text, and convert PDF pages cleanly in your browser.",
    iconName: "FileText",
    accentClass: "text-amber-600 dark:text-amber-400",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
    status: "upcoming",
    launchPhase: 7,
  },
  {
    id: "design",
    name: "Graphic Design Tools",
    shortName: "Design",
    slug: "design-tools",
    description:
      "Templates and visual editors for Instagram posts, stories, Facebook covers, posters, business cards, and slides.",
    iconName: "Palette",
    accentClass: "text-fuchsia-600 dark:text-fuchsia-400",
    badgeClass:
      "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950/50 dark:text-fuchsia-300 dark:border-fuchsia-800/60",
    status: "upcoming",
    launchPhase: 7,
  },
  {
    id: "text",
    name: "Text & Productivity Tools",
    shortName: "Text",
    slug: "text-tools",
    description:
      "Word and character counters, case converters, text cleaners, QR code generator, and everyday calculators.",
    iconName: "Type",
    accentClass: "text-sky-600 dark:text-sky-400",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60",
    status: "upcoming",
    launchPhase: 7,
  },
  {
    id: "developer",
    name: "Developer Tools",
    shortName: "Developer",
    slug: "developer-tools",
    description:
      "Format JSON, HTML, CSS, and JS, encode Base64 and URLs, and convert color palettes instantaneously.",
    iconName: "Code2",
    accentClass: "text-emerald-600 dark:text-emerald-400",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
    status: "upcoming",
    launchPhase: 7,
  },
  {
    id: "education",
    name: "Education Tools",
    shortName: "Education",
    slug: "education-tools",
    description:
      "Scientific calculator, GPA calculator, fraction solver, and focused study timer for students.",
    iconName: "GraduationCap",
    accentClass: "text-violet-600 dark:text-violet-400",
    badgeClass:
      "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/60",
    status: "upcoming",
    launchPhase: 7,
  },
];

export const ACTIVE_CATEGORIES = TOOL_CATEGORIES.filter(
  (category) => category.status === "active"
);

export const UPCOMING_CATEGORIES = TOOL_CATEGORIES.filter(
  (category) => category.status === "upcoming"
);

export function getCategoryById(id: ToolCategoryId): ToolCategory | undefined {
  return TOOL_CATEGORIES.find((category) => category.id === id);
}
