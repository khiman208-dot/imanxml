export interface CompressedResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  mimeType?: "image/webp" | "image/jpeg";
}

/**
 * Compresses an image in the browser using Canvas while preserving crisp readability.
 * Uses WebP by default for storage efficiency, or JPEG when WhatsApp OG crawler compatibility is needed.
 */
export async function compressImageFile(
  input: File,
  options: CompressOptions = {}
): Promise<CompressedResult> {
  const {
    maxWidth = 1440,
    maxHeight = 1440,
    quality = 0.84,
    mimeType = "image/webp",
  } = options;

  const bitmap = await createImageBitmap(input);
  let { width, height } = bitmap;

  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return {
      file: input,
      originalBytes: input.size,
      compressedBytes: input.size,
      width: bitmap.width,
      height: bitmap.height,
    };
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#0a0b0e";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob: Blob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal mengompres gambar"))),
      mimeType,
      quality
    );
  });

  const ext = mimeType === "image/jpeg" ? "jpg" : "webp";
  const baseName = input.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-") || "image";
  const outFile = new File([blob], `${baseName}.${ext}`, {
    type: mimeType,
    lastModified: Date.now(),
  });

  return {
    file: outFile,
    originalBytes: input.size,
    compressedBytes: outFile.size,
    width,
    height,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
