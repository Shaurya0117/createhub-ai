export type ToolCategoryId =
  | "youtube"
  | "image"
  | "ai"
  | "pdf"
  | "design"
  | "text"
  | "developer"
  | "education";

export type ProcessingMode = "client" | "ai" | "hybrid";

export type ToolStatus = "live" | "planned";

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolCategory {
  id: ToolCategoryId;
  name: string;
  shortName: string;
  slug: string;
  description: string;
  iconName:
    | "Video"
    | "Image"
    | "Sparkles"
    | "FileText"
    | "Palette"
    | "Type"
    | "Code2"
    | "GraduationCap";
  accentClass: string;
  badgeClass: string;
  status: "active" | "upcoming";
  launchPhase: number;
}

export interface ToolItem {
  slug: string;
  name: string;
  shortDescription: string;
  category: ToolCategoryId;
  processingMode: ProcessingMode;
  status: ToolStatus;
  launchPhase: number;
  iconName: string;
  keywords: string[];
  popular?: boolean;
  featuredAi?: boolean;
  recentlyAdded?: boolean;
  highlights: string[];
  seoTitle: string;
  seoDescription: string;
  faqs?: ToolFaq[];
  relatedSlugs?: string[];
}
