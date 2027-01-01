"use client";

import { Download, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ImageDropzone } from "@/components/tools/ImageDropzone";
import {
  canvasToBlob,
  encodeUnderTargetBytes,
  formatBytes,
  loadImageFromFile,
  triggerBlobDownload,
} from "@/lib/image/canvas-utils";

type OutputMime = "image/webp" | "image/jpeg" | "image/png";
type CompressionMode = "quality" | "target-kb";

async function createSamplePhotoFile(): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const sky = ctx.createLinearGradient(0, 0, 0, 1000);
  sky.addColorStop(0, "#1d2671");
  sky.addColorStop(0.55, "#c33764");
  sky.addColorStop(1, "#f7b733");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1600, 1000);

  // Sun & layered mountain ridges with subtle texture for realistic compression delta
  ctx.fillStyle = "rgba(255, 240, 200, 0.85)";
  ctx.beginPath();
  ctx.arc(1080, 320, 110, 0, Math.PI * 2);
  ctx.fill();

  const ridges = [
    { y: 540, amp: 80, color: "#3d2252" },
    { y: 660, amp: 60, color: "#27173a" },
    { y: 790, amp: 45, color: "#151226" },
  ];
  ridges.forEach((r, idx) => {
    ctx.fillStyle = r.color;
    ctx.beginPath();
    ctx.moveTo(0, 1000);
    for (let x = 0; x <= 1600; x += 24) {
      const y =
        r.y +
        Math.sin(x * 0.004 + idx * 2) * r.amp +
        Math.cos(x * 0.013 - idx) * (r.amp * 0.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1600, 1000);
    ctx.closePath();
    ctx.fill();
  });

  // Subtle fine noise so PNG/high-res sample is ~600+ KB before compression
  const imgData = ctx.getImageData(0, 0, 1600, 1000);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = ((i * 2654435761) & 15) - 7;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n));
  }
  ctx.putImageData(imgData, 0, 0);

  const blob = await canvasToBlob(canvas, "image/png");
  return new File([blob], "sample-landscape.png", { type: "image/png" });
}

export function ImageCompressorTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string>("");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputDims, setOutputDims] = useState<{ w: number; h: number } | null>(
    null
  );

  const [mode, setMode] = useState<CompressionMode>("quality");
  const [quality, setQuality] = useState(80);
  const [targetKb, setTargetKb] = useState(120);
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = original
  const [format, setFormat] = useState<OutputMime>("image/webp");
  const [splitPct, setSplitPct] = useState(50);
  const [processing, setProcessing] = useState(false);

  const handleSelectFile = useCallback(async (file: File) => {
    const img = await loadImageFromFile(file);
    const nextUrl = URL.createObjectURL(file);
    setSourceUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setSourceFile(file);
    setSourceImg(img);
  }, []);

  const handleLoadSample = useCallback(async () => {
    const sample = await createSamplePhotoFile();
    await handleSelectFile(sample);
  }, [handleSelectFile]);

  useEffect(() => {
    return () => {
      if (sourceUrl) URL.revokeObjectURL(sourceUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [sourceUrl, outputUrl]);

  useEffect(() => {
    if (!sourceImg) return;
    let cancelled = false;

    const run = async () => {
      setProcessing(true);
      const scale =
        maxWidth > 0 && sourceImg.naturalWidth > maxWidth
          ? maxWidth / sourceImg.naturalWidth
          : 1;
      const w = Math.max(1, Math.round(sourceImg.naturalWidth * scale));
      const h = Math.max(1, Math.round(sourceImg.naturalHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(sourceImg, 0, 0, w, h);

      let blob: Blob;
      if (mode === "target-kb" && format !== "image/png") {
        const res = await encodeUnderTargetBytes(
          canvas,
          format,
          Math.max(10, targetKb) * 1024
        );
        blob = res.blob;
      } else {
        blob = await canvasToBlob(
          canvas,
          format,
          format === "image/png" ? undefined : quality / 100
        );
      }

      if (cancelled) return;
      const url = URL.createObjectURL(blob);
      setOutputUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setOutputBlob(blob);
      setOutputDims({ w, h });
      setProcessing(false);
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [sourceImg, mode, quality, targetKb, maxWidth, format]);

  if (!sourceFile || !sourceImg) {
    return (
      <ImageDropzone
        onFileSelected={handleSelectFile}
        onLoadSample={handleLoadSample}
        sampleLabel="Load Sample Photo"
      />
    );
  }

  const savedPct =
    outputBlob && sourceFile.size > 0
      ? Math.round(((sourceFile.size - outputBlob.size) / sourceFile.size) * 100)
      : 0;
  const ext = format === "image/webp" ? "webp" : format === "image/jpeg" ? "jpg" : "png";
  const downloadName = `${sourceFile.name.replace(/\.[^.]+$/, "")}-compressed.${ext}`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <SlidersHorizontal className="h-4 w-4 text-brand" aria-hidden="true" />
            Compression Settings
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
            Output Format
          </label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(
              [
                { label: "WebP", value: "image/webp" },
                { label: "JPG", value: "image/jpeg" },
                { label: "PNG", value: "image/png" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFormat(opt.value)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  format === opt.value
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground hover:bg-surface-muted"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {format !== "image/png" && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Compression Mode
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode("quality")}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  mode === "quality"
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground"
                }`}
              >
                Quality %
              </button>
              <button
                type="button"
                onClick={() => setMode("target-kb")}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                  mode === "target-kb"
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border-subtle bg-background text-foreground"
                }`}
              >
                Target KB
              </button>
            </div>
          </div>
        )}

        {format !== "image/png" && mode === "quality" && (
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="quality-range" className="font-semibold text-foreground">
                Quality
              </label>
              <span className="font-mono font-bold text-brand">{quality}%</span>
            </div>
            <input
              id="quality-range"
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(event) => setQuality(Number(event.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>
        )}

        {format !== "image/png" && mode === "target-kb" && (
          <div>
            <label
              htmlFor="target-kb-input"
              className="block text-xs font-semibold text-foreground"
            >
              Target Max Size (KB)
            </label>
            <input
              id="target-kb-input"
              type="number"
              min={10}
              max={5000}
              value={targetKb}
              onChange={(event) =>
                setTargetKb(Math.max(10, Number(event.target.value) || 50))
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 font-mono text-sm text-foreground focus:border-brand focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[50, 100, 200, 500].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetKb(preset)}
                  className="rounded-lg border border-border-subtle bg-surface-muted px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-brand"
                >
                  {preset} KB
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="max-width-select"
            className="block text-xs font-semibold uppercase tracking-wider text-muted"
          >
            Max Width Cap
          </label>
          <select
            id="max-width-select"
            value={maxWidth}
            onChange={(event) => setMaxWidth(Number(event.target.value))}
            className="mt-1.5 h-10 w-full rounded-xl border border-border-subtle bg-background px-3 text-sm text-foreground focus:border-brand focus:outline-none"
          >
            <option value={0}>
              Keep Original ({sourceImg.naturalWidth}×{sourceImg.naturalHeight})
            </option>
            <option value={1920}>Cap at 1920px wide (Full HD)</option>
            <option value={1280}>Cap at 1280px wide (Web Hero)</option>
            <option value={800}>Cap at 800px wide (Lightweight)</option>
          </select>
        </div>

        {/* Result Stats */}
        <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-4">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Original</span>
            <span className="font-mono font-medium text-foreground">
              {formatBytes(sourceFile.size)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted">
            <span>Compressed</span>
            <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
              {outputBlob ? formatBytes(outputBlob.size) : "..."}
            </span>
          </div>
          {outputDims && (
            <div className="mt-2 flex items-center justify-between text-xs text-muted">
              <span>Dimensions</span>
              <span className="font-mono text-foreground">
                {outputDims.w} × {outputDims.h} px
              </span>
            </div>
          )}
          {outputBlob && (
            <div className="mt-3 border-t border-border-subtle pt-2.5 text-center font-mono text-xs font-semibold">
              {savedPct >= 0 ? (
                <span className="text-teal-600 dark:text-teal-400">
                  Saved {savedPct}% smaller
                </span>
              ) : (
                <span className="text-amber-600 dark:text-amber-400">
                  {Math.abs(savedPct)}% larger (try WebP or JPG)
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={!outputBlob || processing}
          onClick={() => outputBlob && triggerBlobDownload(outputBlob, downloadName)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download {ext.toUpperCase()}
        </button>
      </div>

      {/* Before / After Split Viewer */}
      <div className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-5 lg:col-span-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-foreground">
            Interactive Before / After Split
          </span>
          <span className="font-mono text-xs text-muted">
            Drag slider to inspect sharpness
          </span>
        </div>

        <div className="relative flex min-h-[340px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-slate-950/90">
          {sourceUrl && outputUrl && (
            <div className="relative h-full w-full select-none">
              {/* Compressed bottom layer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={outputUrl}
                alt="Compressed output preview"
                className="mx-auto max-h-[460px] w-full object-contain"
              />
              {/* Original top clipped layer */}
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sourceUrl}
                  alt="Original input preview"
                  className="mx-auto max-h-[460px] w-full object-contain"
                />
              </div>

              {/* Divider bar */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-md"
                style={{ left: `${splitPct}%` }}
              />

              <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] font-medium text-white">
                Original ({formatBytes(sourceFile.size)})
              </span>
              <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-teal-600/90 px-2.5 py-1 font-mono text-[11px] font-medium text-white">
                Compressed ({outputBlob ? formatBytes(outputBlob.size) : "..."})
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="font-mono text-xs text-muted">Original</span>
          <input
            type="range"
            min={0}
            max={100}
            value={splitPct}
            aria-label="Before and after comparison position"
            onChange={(event) => setSplitPct(Number(event.target.value))}
            className="w-full accent-indigo-600"
          />
          <span className="font-mono text-xs text-muted">Compressed</span>
        </div>
      </div>
    </div>
  );
}
