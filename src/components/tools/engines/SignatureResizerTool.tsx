"use client";

import { CheckCircle2, Download, PenTool, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ImageDropzone } from "@/components/tools/ImageDropzone";
import {
  canvasToBlob,
  encodeUnderTargetBytes,
  formatBytes,
  loadImageFromFile,
  triggerBlobDownload,
} from "@/lib/image/canvas-utils";

const DIMENSION_PRESETS = [
  { label: "200 × 80 px (Standard)", w: 200, h: 80 },
  { label: "140 × 60 px (Compact)", w: 140, h: 60 },
  { label: "300 × 120 px (HD Portal)", w: 300, h: 120 },
  { label: "160 × 55 px (Exam Form)", w: 160, h: 55 },
];

async function createSampleSignatureFile(): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 760;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  // Slight off-white shaded paper gradient simulating smartphone photo
  const paper = ctx.createLinearGradient(0, 0, 760, 300);
  paper.addColorStop(0, "#d8d6cf");
  paper.addColorStop(0.6, "#e6e4de");
  paper.addColorStop(1, "#c7c4bc");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 760, 300);

  // Realistic cursive-style ink stroke
  ctx.strokeStyle = "#172554";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(95, 200);
  ctx.bezierCurveTo(135, 85, 195, 70, 210, 185);
  ctx.bezierCurveTo(225, 240, 275, 110, 325, 145);
  ctx.bezierCurveTo(360, 175, 385, 115, 425, 165);
  ctx.bezierCurveTo(475, 210, 520, 95, 585, 160);
  ctx.bezierCurveTo(615, 185, 650, 155, 680, 148);
  ctx.stroke();

  // Baseline flourish
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(115, 226);
  ctx.quadraticCurveTo(395, 208, 665, 222);
  ctx.stroke();

  const blob = await canvasToBlob(canvas, "image/jpeg", 0.94);
  return new File([blob], "sample-signature.jpg", { type: "image/jpeg" });
}

export function SignatureResizerTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(80);
  const [maxKb, setMaxKb] = useState(20);
  const [cleanPaper, setCleanPaper] = useState(true);
  const [threshold, setThreshold] = useState(175);
  const [format, setFormat] = useState<"image/jpeg" | "image/png">("image/jpeg");

  const handleSelectFile = useCallback(async (file: File) => {
    const img = await loadImageFromFile(file);
    setSourceFile(file);
    setSourceImg(img);
  }, []);

  const handleLoadSample = useCallback(async () => {
    const sample = await createSampleSignatureFile();
    await handleSelectFile(sample);
  }, [handleSelectFile]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  useEffect(() => {
    if (!sourceImg) return;
    let cancelled = false;

    const run = async () => {
      const targetW = Math.max(40, Math.min(2000, width));
      const targetH = Math.max(20, Math.min(1200, height));

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // White paper fill and contain-fit so signature never distorts
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, targetW, targetH);

      const scale = Math.min(
        (targetW * 0.92) / sourceImg.naturalWidth,
        (targetH * 0.88) / sourceImg.naturalHeight
      );
      const dw = sourceImg.naturalWidth * scale;
      const dh = sourceImg.naturalHeight * scale;
      const dx = (targetW - dw) * 0.5;
      const dy = (targetH - dh) * 0.5;
      ctx.drawImage(sourceImg, dx, dy, dw, dh);

      if (cleanPaper) {
        const frame = ctx.getImageData(0, 0, targetW, targetH);
        const d = frame.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum >= threshold) {
            d[i] = 255;
            d[i + 1] = 255;
            d[i + 2] = 255;
          } else {
            // Deepen ink strokes for crisp portal legibility
            const factor = Math.max(0.15, (lum / threshold) * 0.65);
            d[i] = Math.round(d[i] * factor);
            d[i + 1] = Math.round(d[i + 1] * factor);
            d[i + 2] = Math.round(d[i + 2] * factor);
          }
        }
        ctx.putImageData(frame, 0, 0);
      }

      const { blob } = await encodeUnderTargetBytes(
        canvas,
        format,
        Math.max(5, maxKb) * 1024
      );
      if (cancelled) return;

      const url = URL.createObjectURL(blob);
      setOutputUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setOutputBlob(blob);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [sourceImg, width, height, maxKb, cleanPaper, threshold, format]);

  if (!sourceFile || !sourceImg) {
    return (
      <ImageDropzone
        onFileSelected={handleSelectFile}
        onLoadSample={handleLoadSample}
        sampleLabel="Load Sample Signature"
        hint="Upload a photo or scan of your signature on white paper • Processed locally"
      />
    );
  }

  const ext = format === "image/png" ? "png" : "jpg";
  const underLimit = outputBlob ? outputBlob.size <= maxKb * 1024 : false;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-5">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <PenTool className="h-4 w-4 text-brand" aria-hidden="true" />
            Portal Dimensions & Limits
          </div>
          <button
            type="button"
            onClick={() => {
              setSourceFile(null);
              setSourceImg(null);
              setOutputBlob(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New file
          </button>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Common Exam & Form Presets
          </label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {DIMENSION_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setWidth(p.w);
                  setHeight(p.h);
                }}
                className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  width === p.w && height === p.h
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground hover:bg-surface-muted"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="sig-w" className="block text-xs font-medium text-muted">
              Width (px)
            </label>
            <input
              id="sig-w"
              type="number"
              min={40}
              max={2000}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value) || 140)}
              className="mt-1 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 font-mono text-sm text-foreground"
            />
          </div>
          <div>
            <label htmlFor="sig-h" className="block text-xs font-medium text-muted">
              Height (px)
            </label>
            <input
              id="sig-h"
              type="number"
              min={20}
              max={1200}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value) || 60)}
              className="mt-1 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 font-mono text-sm text-foreground"
            />
          </div>
          <div>
            <label htmlFor="sig-kb" className="block text-xs font-medium text-muted">
              Max KB
            </label>
            <input
              id="sig-kb"
              type="number"
              min={5}
              max={500}
              value={maxKb}
              onChange={(e) => setMaxKb(Number(e.target.value) || 20)}
              className="mt-1 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 font-mono text-sm text-foreground"
            />
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-muted/50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Clean White Paper
              </p>
              <p className="text-xs text-muted">
                Removes gray camera shadows around ink
              </p>
            </div>
            <input
              type="checkbox"
              checked={cleanPaper}
              aria-label="Clean white paper contrast filter"
              onChange={(e) => setCleanPaper(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </div>

          {cleanPaper && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="sig-thresh" className="text-muted">
                  Paper Cleanup Threshold
                </label>
                <span className="font-mono font-semibold text-brand">
                  {threshold}
                </span>
              </div>
              <input
                id="sig-thresh"
                type="range"
                min={110}
                max={240}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="mt-1.5 w-full accent-indigo-600"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { label: "JPG (Best for KB limit)", val: "image/jpeg" },
              { label: "PNG (Lossless)", val: "image/png" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setFormat(opt.val)}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                format === opt.val
                  ? "border-brand bg-brand-soft text-brand"
                  : "border-border-subtle bg-background text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!outputBlob}
          onClick={() =>
            outputBlob && triggerBlobDownload(outputBlob, `signature-${width}x${height}.${ext}`)
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download Signature ({ext.toUpperCase()})
        </button>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-foreground">
            Processed Signature Preview
          </span>
          {outputBlob && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                underLimit
                  ? "bg-teal-500/15 text-teal-600 dark:text-teal-300"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-300"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {width}×{height} px • {formatBytes(outputBlob.size)}
            </span>
          )}
        </div>

        <div className="my-6 flex min-h-[260px] flex-1 items-center justify-center rounded-xl border border-border-subtle bg-slate-100 p-6 dark:bg-slate-900">
          {outputUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={outputUrl}
              alt="Resized signature output"
              className="max-h-56 border border-slate-300 bg-white object-contain shadow-sm"
            />
          )}
        </div>

        <p className="text-xs text-muted">
          Tip: If faint pen loops disappear, lower the cleanup threshold slider;
          if gray paper shadows remain, raise it slightly.
        </p>
      </div>
    </div>
  );
}
