export const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Please upload a valid JPG, PNG, or WebP image file.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "File exceeds the 20 MB browser-processing limit. Please pick a smaller image.";
  }
  return null;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image file."));
    };
    img.src = url;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to encode image."));
      },
      mimeType,
      quality
    );
  });
}

/**
 * Binary searches encoder quality (0.08..0.96) to fit under targetBytes.
 * Returns the highest-quality blob under targetBytes, or the smallest reachable blob.
 */
export async function encodeUnderTargetBytes(
  canvas: HTMLCanvasElement,
  mimeType: "image/jpeg" | "image/webp" | "image/png",
  targetBytes: number
): Promise<{ blob: Blob; qualityUsed: number }> {
  if (mimeType === "image/png") {
    const blob = await canvasToBlob(canvas, "image/png");
    return { blob, qualityUsed: 1 };
  }

  const maxBlob = await canvasToBlob(canvas, mimeType, 0.95);
  if (maxBlob.size <= targetBytes) {
    return { blob: maxBlob, qualityUsed: 0.95 };
  }

  let low = 0.08;
  let high = 0.94;
  let bestBlob: Blob | null = null;
  let bestQuality = low;
  let smallestBlob = maxBlob;

  for (let i = 0; i < 9; i++) {
    const mid = (low + high) * 0.5;
    const candidate = await canvasToBlob(canvas, mimeType, mid);
    if (candidate.size < smallestBlob.size) {
      smallestBlob = candidate;
    }
    if (candidate.size <= targetBytes) {
      bestBlob = candidate;
      bestQuality = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  return bestBlob
    ? { blob: bestBlob, qualityUsed: Number(bestQuality.toFixed(2)) }
    : { blob: smallestBlob, qualityUsed: 0.08 };
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
