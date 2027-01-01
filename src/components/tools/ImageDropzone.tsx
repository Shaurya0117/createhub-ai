"use client";

import { Sparkles, Upload } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { validateImageFile } from "@/lib/image/canvas-utils";

interface ImageDropzoneProps {
  onFileSelected: (file: File) => void;
  onLoadSample?: () => void;
  sampleLabel?: string;
  accept?: string;
  hint?: string;
}

export function ImageDropzone({
  onFileSelected,
  onLoadSample,
  sampleLabel = "Load Sample Photo",
  accept = "image/jpeg,image/png,image/webp",
  hint = "Supports JPG, PNG, and WebP up to 20 MB • Processed locally in your browser",
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | undefined | null) => {
    if (!file) return;
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    onFileSelected(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
          dragging
            ? "border-brand bg-brand-soft/60"
            : "border-border-subtle bg-surface hover:border-brand/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>

        <p className="mt-4 text-base font-semibold text-foreground">
          Drop your image here, or browse from device
        </p>
        <p className="mt-1 text-xs text-muted">{hint}</p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            Choose Image
          </button>

          {onLoadSample && (
            <button
              type="button"
              onClick={() => {
                setError(null);
                onLoadSample();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-muted/70 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              <Sparkles className="h-4 w-4 text-brand" aria-hidden="true" />
              {sampleLabel}
            </button>
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-300"
        >
          {error}
        </p>
      )}
    </div>
  );
}
