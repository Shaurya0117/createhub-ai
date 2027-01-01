import {
  AlignLeft,
  ArrowLeftRight,
  AtSign,
  Code2,
  Compass,
  ContactRound,
  Crop,
  Eraser,
  FileBadge,
  FileImage,
  FileText,
  GraduationCap,
  Hash,
  Heading1,
  Hexagon,
  Image as ImageIcon,
  LayoutTemplate,
  Lightbulb,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Palette,
  PenTool,
  RectangleHorizontal,
  RefreshCw,
  Share2,
  Sparkles,
  Type,
  Video,
  Wand2,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  AlignLeft,
  ArrowLeftRight,
  AtSign,
  Code2,
  Compass,
  ContactRound,
  Crop,
  Eraser,
  FileBadge,
  FileImage,
  FileText,
  GraduationCap,
  Hash,
  Heading1,
  Hexagon,
  Image: ImageIcon,
  LayoutTemplate,
  Lightbulb,
  Maximize2,
  MessageSquareQuote,
  Minimize2,
  Palette,
  PenTool,
  RectangleHorizontal,
  RefreshCw,
  Share2,
  Sparkles,
  Type,
  Video,
  Wand2,
};

interface ToolIconProps {
  name: string;
  className?: string;
}

export function ToolIcon({ name, className = "h-5 w-5" }: ToolIconProps) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
