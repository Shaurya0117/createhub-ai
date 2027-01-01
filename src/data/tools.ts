import type { ToolCategoryId, ToolItem } from "@/types/tools";

export const TOOLS_REGISTRY: ToolItem[] = [
  // ========================
  // IMAGE TOOLS (Phase 3)
  // ========================
  {
    slug: "image-compressor",
    name: "Image Compressor",
    shortDescription:
      "Shrink JPG, PNG, and WebP file sizes in-browser with target KB control and before/after split.",
    category: "image",
    processingMode: "client",
    status: "live",
    launchPhase: 3,
    iconName: "Minimize2",
    keywords: [
      "compress",
      "shrink",
      "reduce kb",
      "optimize",
      "jpg",
      "png",
      "webp",
      "batch",
    ],
    popular: true,
    recentlyAdded: true,
    highlights: ["100% browser-side", "Target KB mode", "Batch ZIP download"],
    seoTitle: "Free Online Image Compressor — Reduce Image Size Without Losing Quality",
    seoDescription:
      "Compress JPG, PNG, and WebP images locally in your browser with target KB compression and batch ZIP download.",
  },
  {
    slug: "image-resizer",
    name: "Image Resizer",
    shortDescription:
      "Resize single or multiple images by exact pixels, percentage, or social media presets.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "Maximize2",
    keywords: ["resize", "dimensions", "pixels", "width", "height", "batch"],
    popular: true,
    highlights: ["Exact pixel & % lock", "Social media presets", "Batch resize"],
    seoTitle: "Free Online Image Resizer — Exact Pixels & Social Presets",
    seoDescription:
      "Resize JPG, PNG, and WebP images by exact pixels or percentage privately in your browser.",
  },
  {
    slug: "passport-photo-maker",
    name: "Passport-Size Photo Maker",
    shortDescription:
      "Crop to official Nepal, India, US, UK, and Schengen sizes and arrange printable A4 / 4x6 sheets.",
    category: "image",
    processingMode: "client",
    status: "live",
    launchPhase: 3,
    iconName: "ContactRound",
    keywords: [
      "passport",
      "visa",
      "id photo",
      "nepal",
      "india",
      "a4 sheet",
      "35x45",
      "2x2",
    ],
    popular: true,
    recentlyAdded: true,
    highlights: ["Country presets", "A4 & 4x6 print grid", "Private local crop"],
    seoTitle: "Passport Size Photo Maker Online — Printable A4 & Visa Presets",
    seoDescription:
      "Create official passport and visa photos with Nepal, India, US, UK, and Schengen sizes plus printable A4 sheets directly in your browser.",
  },
  {
    slug: "signature-resizer",
    name: "Signature Resizer",
    shortDescription:
      "Clean paper shadows and compress signatures to exact portal limits like 10 KB – 20 KB.",
    category: "image",
    processingMode: "client",
    status: "live",
    launchPhase: 3,
    iconName: "PenTool",
    keywords: [
      "signature",
      "exam form",
      "20kb",
      "10kb",
      "compress signature",
      "portal upload",
    ],
    popular: true,
    highlights: ["Strict KB targeting", "Contrast paper cleanup", "Zero server upload"],
    seoTitle: "Online Signature Resizer — Exact Dimensions & KB Limits",
    seoDescription:
      "Resize and compress scanned or photographed signatures to exact pixel and KB requirements privately on your device.",
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF Converter",
    shortDescription:
      "Combine JPG and PNG images into an ordered, printable PDF with A4, Letter, or fit-to-image layouts.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "FileImage",
    keywords: ["pdf", "jpg to pdf", "png to pdf", "combine images", "a4"],
    highlights: ["Drag-to-reorder pages", "A4 & margin controls", "100% private"],
    seoTitle: "Image to PDF Converter — Combine JPG & PNG Locally",
    seoDescription:
      "Convert JPG, PNG, and WebP images into a clean multi-page PDF without uploading your documents to a server.",
  },
  {
    slug: "image-cropper",
    name: "Image Cropper",
    shortDescription:
      "Crop photos cleanly to 16:9, 1:1, 4:5, or custom aspect ratios with rotation controls.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "Crop",
    keywords: ["crop", "aspect ratio", "16:9", "1:1", "square"],
    highlights: ["Aspect ratio locks", "Rotate & flip", "Instant export"],
    seoTitle: "Free Online Image Cropper — Custom & Social Aspect Ratios",
    seoDescription:
      "Crop images cleanly in your browser using 16:9, 4:5, 1:1, or freeform dimensions.",
  },
  {
    slug: "jpg-to-png",
    name: "JPG to PNG Converter",
    shortDescription:
      "Convert JPEG images to lossless PNG format instantly with batch support.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "ArrowLeftRight",
    keywords: ["jpg to png", "jpeg to png", "convert format", "batch"],
    highlights: ["Lossless PNG output", "Batch conversion", "Strips EXIF GPS"],
    seoTitle: "JPG to PNG Converter Online — Fast & Private",
    seoDescription:
      "Convert JPG images to lossless PNG directly inside your browser with batch downloads.",
  },
  {
    slug: "png-to-jpg",
    name: "PNG to JPG Converter",
    shortDescription:
      "Convert heavy PNG files into lightweight JPG images with custom background fill.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "ArrowLeftRight",
    keywords: ["png to jpg", "jpeg", "transparent background fill", "convert"],
    highlights: ["Quality slider", "Transparency fill color", "Batch export"],
    seoTitle: "PNG to JPG Converter Online — Lightweight Browser Tool",
    seoDescription:
      "Turn PNG graphics into fast-loading JPG files with adjustable quality and background fill.",
  },
  {
    slug: "webp-converter",
    name: "WebP Converter",
    shortDescription:
      "Convert between WebP, JPG, and PNG for modern web performance and compatibility.",
    category: "image",
    processingMode: "client",
    status: "planned",
    launchPhase: 3,
    iconName: "RefreshCw",
    keywords: ["webp", "webp to jpg", "webp to png", "jpg to webp"],
    highlights: ["Two-way conversion", "Smaller web assets", "Batch support"],
    seoTitle: "WebP Converter Online — Convert WebP, JPG & PNG",
    seoDescription:
      "Convert images to and from WebP locally in your browser for faster websites and easy sharing.",
  },
  {
    slug: "background-remover",
    name: "Background Remover",
    shortDescription:
      "Remove photo backgrounds privately in your browser using an on-demand AI segmentation model.",
    category: "image",
    processingMode: "hybrid",
    status: "planned",
    launchPhase: 3,
    iconName: "Eraser",
    keywords: ["remove background", "transparent png", "cutout", "bg remover"],
    highlights: ["Transparent PNG export", "On-demand local model", "No account needed"],
    seoTitle: "Free Background Remover — Transparent PNG in Browser",
    seoDescription:
      "Remove image backgrounds locally in your browser and download crisp transparent PNG cutouts.",
  },

  // ========================
  // YOUTUBE TOOLS (Phase 4 & 6)
  // ========================
  {
    slug: "youtube-thumbnail-maker",
    name: "YouTube Thumbnail Maker",
    shortDescription:
      "Design high-CTR 1280x720 thumbnails with templates, drag-and-drop layers, text effects, and mobile feed preview.",
    category: "youtube",
    processingMode: "hybrid",
    status: "live",
    launchPhase: 4,
    iconName: "LayoutTemplate",
    keywords: [
      "thumbnail",
      "1280x720",
      "youtube thumbnail",
      "canvas editor",
      "ctr",
      "feed preview",
    ],
    popular: true,
    recentlyAdded: true,
    highlights: ["1280x720 HD export", "Mobile feed preview", "Layered text & shadows"],
    seoTitle: "Free YouTube Thumbnail Maker (1280x720) with Mobile Feed Preview",
    seoDescription:
      "Create clickable 1280x720 YouTube thumbnails with drag-and-drop templates, custom fonts, shadows, and live feed preview.",
  },
  {
    slug: "youtube-title-generator",
    name: "YouTube Title Generator",
    shortDescription:
      "Generate curiosity, tutorial, and list-style video titles with a 70-character mobile truncation check.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Heading1",
    keywords: ["youtube title", "ctr hooks", "headline", "70 characters"],
    popular: true,
    highlights: ["CTR hook angles", "Mobile length meter", "Instant variations"],
    seoTitle: "AI YouTube Title Generator — High-CTR Video Headlines",
    seoDescription:
      "Generate clickable YouTube video titles with length previews and multiple psychological hook styles.",
  },
  {
    slug: "youtube-description-generator",
    name: "YouTube Description Generator",
    shortDescription:
      "Create SEO-structured video descriptions with hook intros, chapter placeholders, and CTAs.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "AlignLeft",
    keywords: ["youtube description", "video seo", "chapters", "timestamps"],
    highlights: ["Above-the-fold hook", "Keyword structured", "Ready to copy"],
    seoTitle: "YouTube Description Generator — SEO Video Packaging",
    seoDescription:
      "Write structured, search-friendly YouTube video descriptions with natural keywords and clean formatting.",
  },
  {
    slug: "youtube-tag-hashtag-generator",
    name: "YouTube Tag & Hashtag Generator",
    shortDescription:
      "Generate relevant keyword tags and #hashtags within YouTube's character limits.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Hash",
    keywords: ["tags", "hashtags", "youtube seo", "keywords"],
    highlights: ["500-char tag meter", "Comma-copy ready", "Topical hashtags"],
    seoTitle: "YouTube Tag & Hashtag Generator — Fast Video Metadata",
    seoDescription:
      "Generate relevant YouTube tags and hashtags formatted for one-click copying into YouTube Studio.",
  },
  {
    slug: "youtube-video-idea-generator",
    name: "YouTube Video Idea Generator",
    shortDescription:
      "Brainstorm searchable and high-retention video topics tailored to your channel niche.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Lightbulb",
    keywords: ["video ideas", "content topics", "youtube niche", "shorts"],
    highlights: ["Long-form & Shorts", "Audience pain points", "Series ideas"],
    seoTitle: "YouTube Video Idea Generator — Niche Topics & Hooks",
    seoDescription:
      "Discover fresh, searchable YouTube video ideas and Shorts concepts tailored to your channel audience.",
  },
  {
    slug: "youtube-channel-name-generator",
    name: "YouTube Channel Name Generator",
    shortDescription:
      "Generate memorable, brandable channel names and matching @handle variations.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "AtSign",
    keywords: ["channel name", "youtube handle", "brand name"],
    highlights: ["Niche & tone styles", "@handle ideas", "Memorable options"],
    seoTitle: "YouTube Channel Name Generator — Brandable Names & Handles",
    seoDescription:
      "Find creative YouTube channel names and handle ideas based on your content niche and tone.",
  },
  {
    slug: "youtube-channel-description-generator",
    name: "YouTube Channel Description Generator",
    shortDescription:
      "Craft a clear About-tab bio that explains your channel value, upload schedule, and CTA.",
    category: "youtube",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "FileBadge",
    keywords: ["channel bio", "about tab", "channel description"],
    highlights: ["Clear value pitch", "Subscriber CTA", "Niche keywords"],
    seoTitle: "YouTube Channel Description Generator — Professional About Bio",
    seoDescription:
      "Write a compelling YouTube channel About description that turns visitors into subscribers.",
  },
  {
    slug: "youtube-banner-maker",
    name: "YouTube Banner Maker",
    shortDescription:
      "Design channel art at 2560x1440 with visual TV, desktop, and mobile safe-area guides.",
    category: "youtube",
    processingMode: "client",
    status: "planned",
    launchPhase: 4,
    iconName: "RectangleHorizontal",
    keywords: ["banner", "channel art", "2560x1440", "safe area"],
    highlights: ["Safe-zone guides", "2560x1440 export", "Custom typography"],
    seoTitle: "YouTube Banner Maker (2560x1440) with Safe Area Guides",
    seoDescription:
      "Create crisp 2560x1440 YouTube channel banners with mobile, desktop, and TV safe-zone overlays.",
  },

  // ========================
  // AI CREATION TOOLS (Phase 5 & 6)
  // ========================
  {
    slug: "ai-image-generator",
    name: "AI Image Generator",
    shortDescription:
      "Turn text prompts into crisp images across multiple artistic styles and aspect ratios.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 5,
    iconName: "Wand2",
    keywords: [
      "text to image",
      "ai art",
      "image generator",
      "aspect ratio",
      "illustration",
    ],
    popular: true,
    featuredAi: true,
    recentlyAdded: true,
    highlights: ["Multiple visual styles", "1:1, 16:9, 9:16 ratios", "Protected daily quota"],
    seoTitle: "Free AI Text-to-Image Generator — Styles & Aspect Ratios",
    seoDescription:
      "Create custom AI artwork, illustrations, and visuals from text prompts with style presets and aspect ratio options.",
  },
  {
    slug: "ai-social-post-creator",
    name: "AI Social Media Post Creator",
    shortDescription:
      "Generate ready-to-publish post copy, hooks, and hashtags for Instagram, LinkedIn, X, and Facebook.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Share2",
    keywords: ["social post", "instagram", "linkedin", "marketing copy"],
    featuredAi: true,
    highlights: ["Platform-tuned format", "Tone selector", "Hashtag suggestions"],
    seoTitle: "AI Social Media Post Creator — Platform-Ready Copy",
    seoDescription:
      "Generate engaging social media posts customized for Instagram, LinkedIn, Facebook, and X in seconds.",
  },
  {
    slug: "ai-logo-concept-generator",
    name: "AI Logo Concept Generator",
    shortDescription:
      "Explore clean emblem, wordmark, and minimal icon concepts for your brand or YouTube channel.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 5,
    iconName: "Hexagon",
    keywords: ["logo concept", "brand mark", "icon idea", "ai logo"],
    featuredAi: true,
    highlights: ["Minimal & emblem styles", "Color mood prompts", "Fast brainstorming"],
    seoTitle: "AI Logo Concept Generator — Fast Brand Visual Ideas",
    seoDescription:
      "Generate clean AI logo concepts and visual direction ideas for new channels, projects, and businesses.",
  },
  {
    slug: "ai-caption-generator",
    name: "AI Caption Generator",
    shortDescription:
      "Create punchy captions for Reels, Shorts, TikToks, and carousels in seconds.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "MessageSquareQuote",
    keywords: ["captions", "reels", "shorts", "tiktok", "instagram caption"],
    popular: true,
    featuredAi: true,
    highlights: ["Short & story modes", "Emoji & tone control", "Copy in one click"],
    seoTitle: "AI Caption Generator — Reels, Shorts & Social Captions",
    seoDescription:
      "Generate engaging social captions in multiple tones for Instagram Reels, YouTube Shorts, and TikTok.",
  },
  {
    slug: "ai-writing-assistant",
    name: "AI Writing Assistant",
    shortDescription:
      "Draft, rewrite, summarize, or polish scripts, emails, intros, and outlines clearly.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Sparkles",
    keywords: ["writing assistant", "rewrite", "summarize", "script draft"],
    featuredAi: true,
    highlights: ["Draft & rewrite modes", "Clarity & tone presets", "Length control"],
    seoTitle: "AI Writing Assistant — Draft, Rewrite & Polish Text",
    seoDescription:
      "Improve drafts, summarize notes, and write clear scripts or emails with an intuitive AI writing assistant.",
  },
  {
    slug: "ai-content-ideas-generator",
    name: "AI Content Ideas Generator",
    shortDescription:
      "Turn one topic or audience into weeks of structured blog, Shorts, and social post ideas.",
    category: "ai",
    processingMode: "ai",
    status: "planned",
    launchPhase: 6,
    iconName: "Compass",
    keywords: ["content ideas", "content calendar", "topics", "creator"],
    featuredAi: true,
    highlights: ["Multi-platform angles", "Hook starters", "Audience focused"],
    seoTitle: "AI Content Ideas Generator — Creator & Marketing Brainstorms",
    seoDescription:
      "Generate actionable content ideas and hooks across YouTube, Instagram, blogs, and short-form video.",
  },
];

export function getToolsByCategory(categoryId: ToolCategoryId): ToolItem[] {
  return TOOLS_REGISTRY.filter((tool) => tool.category === categoryId);
}

export function getPopularTools(): ToolItem[] {
  return TOOLS_REGISTRY.filter((tool) => tool.popular);
}

export function getFeaturedAiTools(): ToolItem[] {
  return TOOLS_REGISTRY.filter((tool) => tool.featuredAi);
}

export function getRecentlyAddedTools(): ToolItem[] {
  return TOOLS_REGISTRY.filter((tool) => tool.recentlyAdded);
}

export function searchTools(query: string): ToolItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return TOOLS_REGISTRY.filter((tool) => {
    const haystack = [
      tool.name,
      tool.shortDescription,
      tool.category,
      ...tool.keywords,
      ...tool.highlights,
    ]
      .join(" ")
      .toLowerCase();

    return tokens.every((token) => haystack.includes(token));
  });
}
