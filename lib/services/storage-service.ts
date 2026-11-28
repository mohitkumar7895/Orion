import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES: Record<string, { ext: string; mediaType: "image" | "video" | "document" }> = {
  "image/jpeg": { ext: ".jpg", mediaType: "image" },
  "image/png": { ext: ".png", mediaType: "image" },
  "image/webp": { ext: ".webp", mediaType: "image" },
  "image/avif": { ext: ".avif", mediaType: "image" },
  "image/svg+xml": { ext: ".svg", mediaType: "image" },
  "video/mp4": { ext: ".mp4", mediaType: "video" },
  "video/webm": { ext: ".webm", mediaType: "video" },
  "application/pdf": { ext: ".pdf", mediaType: "document" },
};

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg", ".mp4", ".webm", ".pdf"]);

export interface StoredFileResult {
  fileName: string;
  filePath: string;
  publicUrl: string;
  storageDriver: "local" | "s3";
  mediaType: "image" | "video" | "document";
  mimeType: string;
  fileSize: number;
}

export function validateUploadFile(file: File): {
  ok: boolean;
  error?: string;
  ext?: string;
  mediaType?: "image" | "video" | "document";
} {
  const maxBytes = Number(process.env.MAX_UPLOAD_SIZE_MB || 25) * 1024 * 1024;
  if (file.size <= 0) return { ok: false, error: "File is empty." };
  if (file.size > maxBytes) {
    return { ok: false, error: `File exceeds maximum allowed size (${process.env.MAX_UPLOAD_SIZE_MB || 25} MB).` };
  }

  const mimeMeta = ALLOWED_MIME_TYPES[file.type];
  const originalExt = path.extname(file.name || "").toLowerCase();
  if (!mimeMeta || !ALLOWED_EXTENSIONS.has(originalExt)) {
    return {
      ok: false,
      error: "Unsupported file format. Allowed: JPG, PNG, WebP, AVIF, SVG, MP4, WebM, PDF.",
    };
  }

  return { ok: true, ext: mimeMeta.ext, mediaType: mimeMeta.mediaType };
}

export async function saveUploadedFile(
  file: File,
  category: string,
  replaceFilePath?: string | null
): Promise<StoredFileResult> {
  const check = validateUploadFile(file);
  if (!check.ok || !check.ext || !check.mediaType) {
    throw new Error(check.error || "Invalid upload file.");
  }

  const safeCategory = category.toLowerCase().replace(/[^a-z0-9-_]/g, "") || "general";
  const buffer = Buffer.from(await file.arrayBuffer());

  // Basic magic-byte sanity check for SVG script injection prevention
  if (file.type === "image/svg+xml") {
    const text = buffer.toString("utf8");
    if (/<script[\s>]|on\w+\s*=/i.test(text)) {
      throw new Error("SVG contains disallowed active script attributes.");
    }
  }

  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${check.ext}`;
  const uploadRootRel = process.env.UPLOAD_DIR || "public/uploads";
  const publicPrefix = (process.env.UPLOAD_PUBLIC_PREFIX || "/uploads").replace(/\/$/, "");

  const targetDir = path.resolve(process.cwd(), uploadRootRel, safeCategory);
  try {
    await fs.mkdir(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, uniqueName);
    await fs.writeFile(fullPath, buffer);
  } catch (err: any) {
    if (err?.code === "EROFS" || err?.code === "EACCES" || err?.code === "EPERM") {
      throw new Error(
        "Server filesystem is read-only (serverless hosting). Use an external/S3 media URL or add static assets under public/images/."
      );
    }
    throw err;
  }

  if (replaceFilePath) {
    await deleteStoredFile(replaceFilePath).catch(() => {});
  }

  return {
    fileName: uniqueName,
    filePath: path.posix.join(uploadRootRel.replace(/\\/g, "/"), safeCategory, uniqueName),
    publicUrl: `${publicPrefix}/${safeCategory}/${uniqueName}`,
    storageDriver: "local",
    mediaType: check.mediaType,
    mimeType: file.type,
    fileSize: buffer.length,
  };
}

export async function deleteStoredFile(filePath: string): Promise<void> {
  const normalized = filePath.replace(/\\/g, "/");
  // Never allow deleting outside public/uploads or public/images
  if (!normalized.startsWith("public/uploads/")) {
    return;
  }
  const abs = path.resolve(process.cwd(), normalized);
  const allowedRoot = path.resolve(process.cwd(), "public", "uploads");
  if (!abs.startsWith(allowedRoot)) {
    throw new Error("Invalid file deletion path.");
  }
  await fs.unlink(abs).catch(() => {});
}
