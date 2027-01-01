"use client";

import { ContactRound, Download, Grid, RotateCcw } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ImageDropzone } from "@/components/tools/ImageDropzone";
import {
  canvasToBlob,
  formatBytes,
  loadImageFromFile,
  triggerBlobDownload,
} from "@/lib/image/canvas-utils";

interface PassportPreset {
  id: string;
  label: string;
  specText: string;
  widthPx: number;
  heightPx: number;
}

const PRESETS: PassportPreset[] = [
  {
    id: "nepal",
    label: "Nepal (35×45 mm)",
    specText: "35×45 mm • 413×531 px @ 300 DPI",
    widthPx: 413,
    heightPx: 531,
  },
  {
    id: "india",
    label: "India (35×45 mm)",
    specText: "35×45 mm • 413×531 px @ 300 DPI",
    widthPx: 413,
    heightPx: 531,
  },
  {
    id: "us",
    label: "US Visa / Passport (2×2 in)",
    specText: "2×2 inch • 600×600 px @ 300 DPI",
    widthPx: 600,
    heightPx: 600,
  },
  {
    id: "schengen",
    label: "UK / Schengen (35×45 mm)",
    specText: "35×45 mm • 413×531 px @ 300 DPI",
    widthPx: 413,
    heightPx: 531,
  },
];

type SheetMode = "single" | "4x6" | "a4";

async function createSamplePortraitFile(): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1100;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  ctx.fillStyle = "#f1f5f9";
  ctx.fillRect(0, 0, 900, 1100);

  // Subtle shoulders
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.ellipse(450, 1080, 320, 260, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Shirt collar
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(350, 860);
  ctx.lineTo(450, 960);
  ctx.lineTo(550, 860);
  ctx.closePath();
  ctx.fill();

  // Neck & head silhouette
  ctx.fillStyle = "#d9a982";
  ctx.fillRect(390, 680, 120, 180);
  ctx.beginPath();
  ctx.ellipse(450, 500, 165, 215, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#1e1b18";
  ctx.beginPath();
  ctx.ellipse(450, 360, 175, 130, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Facial features
  ctx.fillStyle = "#1e1b18";
  ctx.beginPath();
  ctx.arc(385, 485, 14, 0, Math.PI * 2);
  ctx.arc(515, 485, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#9c6848";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(450, 490);
  ctx.lineTo(444, 560);
  ctx.lineTo(462, 566);
  ctx.stroke();

  ctx.strokeStyle = "#7c3f34";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(450, 608, 36, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const blob = await canvasToBlob(canvas, "image/png");
  return new File([blob], "sample-portrait.png", { type: "image/png" });
}

export function PassportPhotoTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [preset, setPreset] = useState<PassportPreset>(PRESETS[0]);
  const [sheetMode, setSheetMode] = useState<SheetMode>("a4");
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [showGuides, setShowGuides] = useState(true);
  const [exportSize, setExportSize] = useState<number>(0);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );

  const handleSelectFile = useCallback(async (file: File) => {
    const img = await loadImageFromFile(file);
    setSourceFile(file);
    setSourceImg(img);
    setZoom(1.1);
    setOffsetX(0);
    setOffsetY(0);
  }, []);

  const handleLoadSample = useCallback(async () => {
    const sample = await createSamplePortraitFile();
    await handleSelectFile(sample);
  }, [handleSelectFile]);

  const drawSingleTile = useCallback(
    (ctx: CanvasRenderingContext2D, tw: number, th: number) => {
      if (!sourceImg) return;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, tw, th);

      const baseScale = Math.max(
        tw / sourceImg.naturalWidth,
        th / sourceImg.naturalHeight
      );
      const scale = baseScale * zoom;
      const dw = sourceImg.naturalWidth * scale;
      const dh = sourceImg.naturalHeight * scale;
      const dx = (tw - dw) * 0.5 + offsetX;
      const dy = (th - dh) * 0.5 + offsetY;
      ctx.drawImage(sourceImg, dx, dy, dw, dh);
    },
    [sourceImg, bgColor, zoom, offsetX, offsetY]
  );

  // Render live interactive preview tile
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !sourceImg) return;
    canvas.width = preset.widthPx;
    canvas.height = preset.heightPx;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawSingleTile(ctx, preset.widthPx, preset.heightPx);

    if (showGuides) {
      ctx.save();
      ctx.strokeStyle = "rgba(79, 70, 229, 0.72)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(
        preset.widthPx * 0.5,
        preset.heightPx * 0.44,
        preset.widthPx * 0.28,
        preset.heightPx * 0.31,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      // Eye line guide
      ctx.strokeStyle = "rgba(13, 148, 136, 0.65)";
      ctx.beginPath();
      ctx.moveTo(0, preset.heightPx * 0.42);
      ctx.lineTo(preset.widthPx, preset.heightPx * 0.42);
      ctx.stroke();
      ctx.restore();
    }
  }, [sourceImg, preset, drawSingleTile, showGuides]);

  const buildExportBlob = useCallback(
    async (format: "image/jpeg" | "image/png"): Promise<Blob> => {
      const tileCanvas = document.createElement("canvas");
      tileCanvas.width = preset.widthPx;
      tileCanvas.height = preset.heightPx;
      const tileCtx = tileCanvas.getContext("2d");
      if (!tileCtx) throw new Error("Canvas error");
      drawSingleTile(tileCtx, preset.widthPx, preset.heightPx);

      if (sheetMode === "single") {
        return canvasToBlob(tileCanvas, format, 0.94);
      }

      // 300 DPI printable sheet dimensions
      const sheetW = sheetMode === "4x6" ? 1800 : 2480;
      const sheetH = sheetMode === "4x6" ? 1200 : 3508;
      const cols = sheetMode === "4x6" ? (preset.widthPx > 500 ? 2 : 3) : 4;
      const rows = sheetMode === "4x6" ? 2 : 2;
      const gap = 36;

      const sheet = document.createElement("canvas");
      sheet.width = sheetW;
      sheet.height = sheetH;
      const sctx = sheet.getContext("2d");
      if (!sctx) throw new Error("Canvas error");

      sctx.fillStyle = "#ffffff";
      sctx.fillRect(0, 0, sheetW, sheetH);

      const gridW = cols * preset.widthPx + (cols - 1) * gap;
      const gridH = rows * preset.heightPx + (rows - 1) * gap;
      const startX = (sheetW - gridW) * 0.5;
      const startY = sheetMode === "a4" ? 180 : (sheetH - gridH) * 0.5;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = startX + c * (preset.widthPx + gap);
          const y = startY + r * (preset.heightPx + gap);
          sctx.drawImage(tileCanvas, x, y);
          // Subtle light trim border for scissors
          sctx.strokeStyle = "#cbd5e1";
          sctx.lineWidth = 2;
          sctx.strokeRect(x, y, preset.widthPx, preset.heightPx);
        }
      }

      return canvasToBlob(sheet, format, 0.94);
    },
    [preset, sheetMode, drawSingleTile]
  );

  useEffect(() => {
    if (!sourceImg) return;
    let cancelled = false;
    buildExportBlob("image/jpeg").then((b) => {
      if (!cancelled) setExportSize(b.size);
    });
    return () => {
      cancelled = true;
    };
  }, [sourceImg, buildExportBlob]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      ox: offsetX,
      oy: offsetY,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    const dx = (event.clientX - dragRef.current.x) * 1.4;
    const dy = (event.clientY - dragRef.current.y) * 1.4;
    setOffsetX(dragRef.current.ox + dx);
    setOffsetY(dragRef.current.oy + dy);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  if (!sourceFile || !sourceImg) {
    return (
      <ImageDropzone
        onFileSelected={handleSelectFile}
        onLoadSample={handleLoadSample}
        sampleLabel="Load Sample Portrait"
        hint="Front-facing photo on a bright background • Processed 100% locally"
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <ContactRound className="h-4 w-4 text-brand" aria-hidden="true" />
            Passport & Sheet Settings
          </div>
          <button
            type="button"
            onClick={() => {
              setSourceFile(null);
              setSourceImg(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New photo
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Document Size Preset
          </label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p)}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  preset.id === p.id
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground hover:bg-surface-muted"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 font-mono text-[11px] text-muted">
            {preset.specText}
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="pp-zoom" className="font-semibold text-foreground">
              Zoom Framing
            </label>
            <span className="font-mono font-bold text-brand">
              {zoom.toFixed(2)}×
            </span>
          </div>
          <input
            id="pp-zoom"
            type="range"
            min={0.75}
            max={2.6}
            step={0.02}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="mt-1.5 w-full accent-indigo-600"
          />
          <button
            type="button"
            onClick={() => {
              setZoom(1.1);
              setOffsetX(0);
              setOffsetY(0);
            }}
            className="mt-1 text-xs font-medium text-brand hover:underline"
          >
            Reset centering
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Export Layout
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                { id: "single", label: "Single Photo" },
                { id: "4x6", label: "4×6 Sheet" },
                { id: "a4", label: "A4 (8 Photos)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSheetMode(opt.id)}
                className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-semibold ${
                  sheetMode === opt.id
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground"
                }`}
              >
                {opt.id !== "single" && <Grid className="h-3.5 w-3.5" aria-hidden="true" />}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface-muted/50 px-3.5 py-2.5 text-xs">
          <span className="font-medium text-foreground">Margin Fill Color</span>
          <div className="flex items-center gap-2">
            {[
              { name: "White", color: "#ffffff" },
              { name: "Studio Blue", color: "#dbeafe" },
              { name: "Light Gray", color: "#f1f5f9" },
            ].map((c) => (
              <button
                key={c.color}
                type="button"
                onClick={() => setBgColor(c.color)}
                aria-label={c.name}
                title={c.name}
                className={`h-6 w-6 rounded-full border-2 ${
                  bgColor === c.color
                    ? "border-brand scale-110"
                    : "border-slate-300"
                }`}
                style={{ backgroundColor: c.color }}
              />
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-border-subtle px-3.5 py-2.5 text-xs font-medium text-foreground">
          <span>Show Head & Eye Alignment Guides (preview only)</span>
          <input
            type="checkbox"
            checked={showGuides}
            onChange={(e) => setShowGuides(e.target.checked)}
            className="h-4 w-4 accent-indigo-600"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={async () => {
              const blob = await buildExportBlob("image/jpeg");
              triggerBlobDownload(blob, `passport-${preset.id}-${sheetMode}.jpg`);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download JPG
          </button>
          <button
            type="button"
            onClick={async () => {
              const blob = await buildExportBlob("image/png");
              triggerBlobDownload(blob, `passport-${preset.id}-${sheetMode}.png`);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-brand/50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PNG
          </button>
        </div>

        {exportSize > 0 && (
          <p className="text-center font-mono text-[11px] text-muted">
            Estimated JPG export size: {formatBytes(exportSize)}
          </p>
        )}
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-7">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-foreground">
            Drag Photo to Center Inside Guides
          </span>
          <span className="font-mono text-xs text-muted">
            {preset.widthPx}×{preset.heightPx} px
          </span>
        </div>

        <div className="my-5 flex flex-1 items-center justify-center rounded-xl border border-border-subtle bg-slate-900 p-6">
          <canvas
            ref={previewCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="max-h-[420px] w-auto cursor-grab rounded-sm border border-slate-500 shadow-xl active:cursor-grabbing"
          />
        </div>

        <p className="text-xs text-muted">
          When printing an A4 or 4×6 sheet, choose &ldquo;Actual Size /
          100%&rdquo; in your print dialog so cut sizes remain exact.
        </p>
      </div>
    </div>
  );
}
