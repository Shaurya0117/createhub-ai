"use client";

import {
  AlertTriangle,
  Download,
  Eye,
  LayoutTemplate,
  Monitor,
  Smartphone,
  Upload,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  canvasToBlob,
  loadImageFromFile,
  triggerBlobDownload,
  validateImageFile,
} from "@/lib/image/canvas-utils";

interface ThumbnailPreset {
  id: string;
  name: string;
  bgStart: string;
  bgEnd: string;
  badgeText: string;
  badgeBg: string;
  headline: string;
  subline: string;
  accentColor: string;
}

const THUMB_TEMPLATES: ThumbnailPreset[] = [
  {
    id: "tech",
    name: "Tech Breakdown",
    bgStart: "#0f172a",
    bgEnd: "#312e81",
    badgeText: "2026 TESTED",
    badgeBg: "#f59e0b",
    headline: "STOP DOING",
    subline: "THIS WRONG!",
    accentColor: "#fde047",
  },
  {
    id: "creator",
    name: "Creator Growth",
    bgStart: "#18181b",
    bgEnd: "#881337",
    badgeText: "SECRET STEP",
    badgeBg: "#fb7185",
    headline: "10X FASTER",
    subline: "WORKFLOW",
    accentColor: "#fda4af",
  },
  {
    id: "tutorial",
    name: "Clean Tutorial",
    bgStart: "#042f2e",
    bgEnd: "#0f172a",
    badgeText: "FULL GUIDE",
    badgeBg: "#2dd4bf",
    headline: "BUILD IT IN",
    subline: "15 MINUTES",
    accentColor: "#5eead4",
  },
];

export function YouTubeThumbnailTool() {
  const [template, setTemplate] = useState<ThumbnailPreset>(THUMB_TEMPLATES[0]);
  const [bgStart, setBgStart] = useState(template.bgStart);
  const [bgEnd, setBgEnd] = useState(template.bgEnd);
  const [badgeText, setBadgeText] = useState(template.badgeText);
  const [badgeBg, setBadgeBg] = useState(template.badgeBg);
  const [headline, setHeadline] = useState(template.headline);
  const [subline, setSubline] = useState(template.subline);
  const [headlineColor, setHeadlineColor] = useState("#ffffff");
  const [accentColor, setAccentColor] = useState(template.accentColor);
  const [fontSize, setFontSize] = useState(112);
  const [showSafeZone, setShowSafeZone] = useState(true);

  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);
  const [bgDim, setBgDim] = useState(0.42);
  const [textPos, setTextPos] = useState({ x: 84, y: 215 });

  // Simulated Feed Preview fields
  const [videoTitle, setVideoTitle] = useState(
    "I Tested This Workflow For 30 Days — Here Is What Actually Worked"
  );
  const [channelName, setChannelName] = useState("Your Channel");
  const [feedMode, setFeedMode] = useState<"mobile" | "desktop">("mobile");
  const [uploadError, setUploadError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const feedCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{ x: number; y: number; tx: number; ty: number } | null>(
    null
  );

  const applyTemplate = (t: ThumbnailPreset) => {
    setTemplate(t);
    setBgStart(t.bgStart);
    setBgEnd(t.bgEnd);
    setBadgeText(t.badgeText);
    setBadgeBg(t.badgeBg);
    setHeadline(t.headline);
    setSubline(t.subline);
    setAccentColor(t.accentColor);
    setTextPos({ x: 84, y: 215 });
  };

  const handleBgUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    setUploadError(null);
    const img = await loadImageFromFile(file);
    setBgImage(img);
  };

  const renderScene = useCallback(
    (ctx: CanvasRenderingContext2D, includeSafeOverlay: boolean) => {
      const W = 1280;
      const H = 720;

      // Backdrop gradient
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, bgStart);
      grad.addColorStop(1, bgEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (bgImage) {
        const scale = Math.max(
          W / bgImage.naturalWidth,
          H / bgImage.naturalHeight
        );
        const dw = bgImage.naturalWidth * scale;
        const dh = bgImage.naturalHeight * scale;
        ctx.drawImage(bgImage, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);

        ctx.fillStyle = `rgba(9, 13, 22, ${bgDim})`;
        ctx.fillRect(0, 0, W, H);
      } else {
        // Studio radial spotlight + decorative grid
        const spot = ctx.createRadialGradient(960, 340, 20, 960, 340, 560);
        spot.addColorStop(0, "rgba(255, 255, 255, 0.16)");
        spot.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.lineWidth = 2;
        ctx.strokeRect(48, 48, W - 96, H - 96);
      }

      // Badge pill above headline
      if (badgeText.trim()) {
        ctx.save();
        ctx.font = "800 32px sans-serif";
        const padX = 22;
        const textW = ctx.measureText(badgeText.toUpperCase()).width;
        const pillW = textW + padX * 2;
        const pillH = 54;
        const px = textPos.x;
        const py = textPos.y - 78;

        ctx.fillStyle = badgeBg;
        ctx.beginPath();
        ctx.roundRect(px, py, pillW, pillH, 12);
        ctx.fill();

        ctx.fillStyle = "#090d16";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText.toUpperCase(), px + padX, py + pillH * 0.5 + 1);
        ctx.restore();
      }

      // Headline & Subline with heavy stroke + drop shadow for mobile contrast
      const drawBoldLine = (
        text: string,
        x: number,
        y: number,
        fill: string
      ) => {
        if (!text.trim()) return;
        ctx.save();
        ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textBaseline = "top";
        ctx.lineJoin = "round";
        ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 8;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = Math.max(8, Math.round(fontSize * 0.14));
        ctx.strokeText(text, x, y);
        ctx.shadowColor = "transparent";
        ctx.fillStyle = fill;
        ctx.fillText(text, x, y);
        ctx.restore();
      };

      drawBoldLine(headline, textPos.x, textPos.y, headlineColor);
      drawBoldLine(
        subline,
        textPos.x,
        textPos.y + fontSize * 1.08,
        accentColor
      );

      // YouTube Timestamp Safe-Zone Guide (preview only)
      if (includeSafeOverlay) {
        ctx.save();
        ctx.fillStyle = "rgba(225, 29, 72, 0.25)";
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.fillRect(1080, 624, 168, 64);
        ctx.strokeRect(1080, 624, 168, 64);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 22px monospace";
        ctx.fillText("12:45 SAFE", 1094, 663);
        ctx.restore();
      }
    },
    [
      bgStart,
      bgEnd,
      bgImage,
      bgDim,
      badgeText,
      badgeBg,
      headline,
      subline,
      headlineColor,
      accentColor,
      fontSize,
      textPos,
    ]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    renderScene(ctx, showSafeZone);

    // Sync clean thumbnail snapshot directly onto the live feed canvas
    const feedCanvas = feedCanvasRef.current;
    if (feedCanvas) {
      feedCanvas.width = 640;
      feedCanvas.height = 360;
      const fctx = feedCanvas.getContext("2d");
      if (fctx) {
        fctx.save();
        fctx.scale(0.5, 0.5);
        renderScene(fctx, false);
        fctx.restore();
      }
    }
  }, [renderScene, showSafeZone]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      tx: textPos.x,
      ty: textPos.y,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = 1280 / Math.max(1, rect.width);
    const scaleY = 720 / Math.max(1, rect.height);
    const nextX = Math.max(
      24,
      Math.min(920, dragRef.current.tx + (event.clientX - dragRef.current.x) * scaleX)
    );
    const nextY = Math.max(
      95,
      Math.min(480, dragRef.current.ty + (event.clientY - dragRef.current.y) * scaleY)
    );
    setTextPos({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleExport = async (mime: "image/png" | "image/jpeg") => {
    const out = document.createElement("canvas");
    out.width = 1280;
    out.height = 720;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    renderScene(ctx, false);
    const blob = await canvasToBlob(out, mime, mime === "image/jpeg" ? 0.92 : undefined);
    const ext = mime === "image/png" ? "png" : "jpg";
    triggerBlobDownload(blob, `youtube-thumbnail-1280x720.${ext}`);
  };

  const titleTooLong = videoTitle.trim().length > 68;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Sidebar */}
        <div className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-foreground">
              <LayoutTemplate className="h-4 w-4 text-brand" aria-hidden="true" />
              1280×720 Thumbnail Editor
            </div>
            <span className="font-mono text-[11px] text-muted">16:9 HD</span>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Starter Templates
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {THUMB_TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => applyTemplate(t)}
                  className={`rounded-xl border px-2 py-2 text-xs font-medium transition-colors ${
                    template.id === t.id
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border-subtle bg-background text-foreground hover:bg-surface-muted"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="yt-badge" className="block text-xs font-medium text-muted">
                Top Pill Badge
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="yt-badge"
                  type="text"
                  value={badgeText}
                  maxLength={24}
                  onChange={(e) => setBadgeText(e.target.value)}
                  className="h-9 flex-1 rounded-xl border border-border-subtle bg-background px-3 text-sm text-foreground"
                />
                <input
                  type="color"
                  aria-label="Badge color"
                  value={badgeBg}
                  onChange={(e) => setBadgeBg(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-xl border border-border-subtle bg-background p-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="yt-head" className="block text-xs font-medium text-muted">
                Headline Line 1
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="yt-head"
                  type="text"
                  value={headline}
                  maxLength={22}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="h-9 flex-1 rounded-xl border border-border-subtle bg-background px-3 text-sm font-semibold text-foreground"
                />
                <input
                  type="color"
                  aria-label="Headline color"
                  value={headlineColor}
                  onChange={(e) => setHeadlineColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-xl border border-border-subtle bg-background p-1"
                />
              </div>
            </div>

            <div>
              <label htmlFor="yt-sub" className="block text-xs font-medium text-muted">
                Accent Line 2
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id="yt-sub"
                  type="text"
                  value={subline}
                  maxLength={22}
                  onChange={(e) => setSubline(e.target.value)}
                  className="h-9 flex-1 rounded-xl border border-border-subtle bg-background px-3 text-sm font-semibold text-foreground"
                />
                <input
                  type="color"
                  aria-label="Accent line color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-xl border border-border-subtle bg-background p-1"
                />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="yt-fsize" className="font-semibold text-foreground">
                Text Size
              </label>
              <span className="font-mono font-bold text-brand">{fontSize}px</span>
            </div>
            <input
              id="yt-fsize"
              type="range"
              min={64}
              max={152}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="mt-1.5 w-full accent-indigo-600"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border-subtle bg-surface-muted/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                Background Image
              </span>
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleBgUpload}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-foreground hover:border-brand"
                >
                  <Upload className="h-3 w-3" aria-hidden="true" />
                  Upload
                </button>
                {bgImage && (
                  <button
                    type="button"
                    onClick={() => setBgImage(null)}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {bgImage ? (
              <div>
                <div className="flex justify-between text-[11px] text-muted">
                  <span>Dark Contrast Overlay</span>
                  <span>{Math.round(bgDim * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.05}
                  value={bgDim}
                  onChange={(e) => setBgDim(Number(e.target.value))}
                  className="mt-1 w-full accent-indigo-600"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs text-muted">
                <label className="flex items-center gap-1.5">
                  Start
                  <input
                    type="color"
                    value={bgStart}
                    onChange={(e) => setBgStart(e.target.value)}
                    className="h-7 w-9 rounded border border-border-subtle p-0.5"
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  End
                  <input
                    type="color"
                    value={bgEnd}
                    onChange={(e) => setBgEnd(e.target.value)}
                    className="h-7 w-9 rounded border border-border-subtle p-0.5"
                  />
                </label>
              </div>
            )}
            {uploadError && (
              <p className="text-xs text-rose-500">{uploadError}</p>
            )}
          </div>

          <label className="flex items-center justify-between rounded-xl border border-border-subtle px-3 py-2 text-xs font-medium text-foreground">
            <span>YouTube Timestamp Safe-Zone Guide</span>
            <input
              type="checkbox"
              checked={showSafeZone}
              onChange={(e) => setShowSafeZone(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleExport("image/png")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-3 text-xs font-semibold text-white transition-colors hover:bg-brand-hover sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export PNG
            </button>
            <button
              type="button"
              onClick={() => handleExport("image/jpeg")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-3 text-xs font-semibold text-foreground transition-colors hover:border-brand sm:text-sm"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export JPG
            </button>
          </div>
        </div>

        {/* Interactive Canvas + Live Feed Preview */}
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-foreground">
                Drag Text Layers on Canvas
              </span>
              <span className="font-mono text-xs text-muted">
                Export: 1280 × 720 px
              </span>
            </div>
            <div className="overflow-hidden rounded-xl border border-border-subtle bg-slate-950">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                className="aspect-video w-full cursor-move touch-none"
              />
            </div>
          </div>

          {/* Differentiator: Simulated YouTube Mobile & Desktop Feed Preview */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Eye className="h-4 w-4 text-brand" aria-hidden="true" />
                Live YouTube Feed Packaging Preview
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeedMode("mobile")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    feedMode === "mobile"
                      ? "bg-brand text-white"
                      : "bg-surface-muted text-muted"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Mobile
                </button>
                <button
                  type="button"
                  onClick={() => setFeedMode("desktop")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    feedMode === "desktop"
                      ? "bg-brand text-white"
                      : "bg-surface-muted text-muted"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Desktop
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-5 md:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="yt-feed-title" className="font-medium text-foreground">
                      Test Your Video Title
                    </label>
                    <span
                      className={`font-mono ${
                        titleTooLong ? "text-amber-500" : "text-teal-600 dark:text-teal-400"
                      }`}
                    >
                      {videoTitle.length} chars
                    </span>
                  </div>
                  <input
                    id="yt-feed-title"
                    type="text"
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 text-sm text-foreground"
                  />
                  {titleTooLong && (
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      Titles over ~68 chars often truncate on mobile feeds.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="yt-chan" className="block text-xs font-medium text-muted">
                    Channel Name
                  </label>
                  <input
                    id="yt-chan"
                    type="text"
                    value={channelName}
                    onChange={(e) => setChannelName(e.target.value)}
                    className="mt-1 h-9 w-full rounded-xl border border-border-subtle bg-background px-3 text-sm text-foreground"
                  />
                </div>
              </div>

              <div className="flex items-center justify-center rounded-xl border border-border-subtle bg-background p-4">
                <div
                  className={
                    feedMode === "mobile" ? "w-full max-w-[300px]" : "w-full max-w-[360px]"
                  }
                >
                  <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
                    <canvas
                      ref={feedCanvasRef}
                      aria-label="YouTube feed thumbnail preview"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-1.5 bottom-1.5 rounded bg-black/85 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      12:45
                    </span>
                  </div>
                  <div className="mt-2.5 flex gap-2.5">
                    <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500" />
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm leading-snug font-semibold text-foreground">
                        {videoTitle || "Your Video Title"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {channelName || "Channel"} • 42K views • 2 hours ago
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
