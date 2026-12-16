import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { put, del } from "@vercel/blob";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MiB (5,242,880 bytes)

export const ALLOWED_MIME_TYPES = Object.freeze(
  new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ]),
);

export const EXTENSION_MAP = Object.freeze({
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
});

export const CANONICAL_MIME_MAP = Object.freeze({
  "image/jpeg": "image/jpeg",
  "image/jpg": "image/jpeg",
  "image/png": "image/png",
  "image/webp": "image/webp",
});

/**
 * Validates file magic bytes to verify genuine image content.
 * Specifically accepts raster formats JPEG, PNG, and WebP.
 * Strictly rejects SVG, HTML, scripts, PDFs, and all other non-image formats.
 *
 * Limitation note: Magic-byte inspection verifies standard file header signatures.
 * It does not perform full pixel decompression or payload decoding, but prevents
 * extension spoofing and executable/SVG script upload.
 *
 * @param {Buffer} buffer
 * @returns {string | null} Detected canonical MIME type or null if unrecognized
 */
export function verifyImageMagicBytes(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF (bytes 0-3) ... WEBP (bytes 8-11)
  const riff = buffer.toString("ascii", 0, 4);
  const webp = buffer.toString("ascii", 8, 12);
  if (riff === "RIFF" && webp === "WEBP") {
    return "image/webp";
  }

  return null;
}

/**
 * Saves an uploaded organizational image file.
 *
 * On Vercel the filesystem is read-only and ephemeral, so uploads go to
 * Vercel Blob whenever BLOB_READ_WRITE_TOKEN is configured (it is set
 * automatically when the Blob store is connected to the project). Without
 * a token, local development falls back to public/uploads/org on disk.
 *
 * Requirements enforced:
 * - Empty files rejected.
 * - Files exceeding 5 MiB rejected.
 * - Format verified solely by magic bytes (JPEG, PNG, WebP only). SVG rejected.
 * - Original client filename completely discarded.
 * - Random UUIDv4 filename with org- prefix generated.
 * - Stored under uploads/org/ in Vercel Blob (or public/uploads/org/ locally).
 *
 * @param {Buffer} buffer
 * @param {object} [options]
 * @param {Function} [options.putFn] - Injectable Vercel Blob put() for tests.
 * @param {string} [options.uploadDir] - Force local-disk storage in this directory (tests).
 * @returns {Promise<{ ok: boolean, code?: string, message?: string, url?: string, filename?: string, mime_type?: string, size?: number }>}
 */
export async function saveUploadedOrgImage(buffer, options = {}) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    return {
      ok: false,
      code: "EMPTY_FILE",
      message: "الملف فارغ أو غير صالح",
    };
  }

  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return {
      ok: false,
      code: "FILE_TOO_LARGE",
      message: "حجم الصورة يتجاوز الحد الأقصى المسموح به (5 ميجابايت)",
    };
  }

  const detectedMime = verifyImageMagicBytes(buffer);
  if (!detectedMime || !ALLOWED_MIME_TYPES.has(detectedMime)) {
    return {
      ok: false,
      code: "INVALID_IMAGE_TYPE",
      message: "نوع الصورة غير مدعوم. الصيغ المدعومة هي JPG و PNG و WebP فقط",
    };
  }

  const ext = EXTENSION_MAP[detectedMime] || ".jpg";
  const uniqueId = crypto.randomUUID();
  const filename = `org-${uniqueId}${ext}`;
  const canonicalMime = CANONICAL_MIME_MAP[detectedMime] || detectedMime;

  const putFn = options.putFn || (process.env.BLOB_READ_WRITE_TOKEN ? put : null);
  if (putFn && !options.uploadDir) {
    try {
      const blob = await putFn(`uploads/org/${filename}`, buffer, {
        access: "public",
        contentType: canonicalMime,
        addRandomSuffix: false,
      });
      return {
        ok: true,
        url: blob.url,
        filename,
        mime_type: canonicalMime,
        size: buffer.length,
      };
    } catch {
      return {
        ok: false,
        code: "STORAGE_ERROR",
        message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
      };
    }
  }

  if (process.env.NODE_ENV === "production" && !options.uploadDir) {
    // Never write to the serverless filesystem in production: it is
    // read-only, and anything written to /tmp would vanish anyway.
    return {
      ok: false,
      code: "STORAGE_ERROR",
      message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
    };
  }

  const targetDir =
    options.uploadDir || path.join(process.cwd(), "public", "uploads", "org");
  const resolvedTargetDir = path.resolve(/* turbopackIgnore: true */ targetDir);
  const filePath = path.join(/* turbopackIgnore: true */ resolvedTargetDir, filename);
  if (path.dirname(filePath) !== resolvedTargetDir) {
    return {
      ok: false,
      code: "STORAGE_ERROR",
      message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
    };
  }

  try {
    await fs.mkdir(resolvedTargetDir, { recursive: true });
    await fs.writeFile(filePath, buffer);

    return {
      ok: true,
      url: `/uploads/org/${filename}`,
      filename,
      mime_type: canonicalMime,
      size: buffer.length,
    };
  } catch {
    return {
      ok: false,
      code: "STORAGE_ERROR",
      message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
    };
  }
}

/**
 * Safely deletes an uploaded organizational image.
 * Strictly limited to our own uploads: Vercel Blob URLs under
 * uploads/org/org-<uuid>.<ext>, or local files matching
 * /uploads/org/org-<uuid>.<ext>. Refuses anything else.
 *
 * Note: This utility is provided for maintenance and test cleanup. It is NOT
 * automatically connected to content deletion or update workflows.
 *
 * @param {string} imageUrl
 * @param {object} [options]
 * @param {Function} [options.putFn] - Injectable Vercel Blob put() for tests.
 * @param {string} [options.uploadDir] - Force local-disk storage in this directory (tests).
 * @returns {Promise<boolean>}
 */
export async function safeDeleteUploadedOrgImage(imageUrl, options = {}) {
  if (!imageUrl || typeof imageUrl !== "string") return false;

  if (/^https:\/\//i.test(imageUrl)) {
    let parsed;
    try {
      parsed = new URL(imageUrl);
    } catch {
      return false;
    }
    if (!parsed.hostname.endsWith(".public.blob.vercel-storage.com")) return false;
    if (!/^\/uploads\/org\/org-[a-f0-9\-]+(\.jpg|\.png|\.webp)$/i.test(parsed.pathname)) {
      return false;
    }
    try {
      await (options.delFn || del)(imageUrl);
      return true;
    } catch {
      return false;
    }
  }

  const normalized = path.normalize(imageUrl).replace(/\\/g, "/");
  if (!normalized.startsWith("/uploads/org/")) return false;

  const filename = path.basename(normalized);
  if (!/^org-[a-f0-9\-]+(\.jpg|\.png|\.webp)$/i.test(filename)) {
    return false;
  }

  const putFn = options.putFn || (process.env.BLOB_READ_WRITE_TOKEN ? put : null);
  if (putFn && !options.uploadDir) {
    try {
      const blob = await putFn(`uploads/org/${filename}`, buffer, {
        access: "public",
        contentType: canonicalMime,
        addRandomSuffix: false,
      });
      return {
        ok: true,
        url: blob.url,
        filename,
        mime_type: canonicalMime,
        size: buffer.length,
      };
    } catch {
      return {
        ok: false,
        code: "STORAGE_ERROR",
        message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
      };
    }
  }

  if (process.env.NODE_ENV === "production" && !options.uploadDir) {
    // Never write to the serverless filesystem in production: it is
    // read-only, and anything written to /tmp would vanish anyway.
    return {
      ok: false,
      code: "STORAGE_ERROR",
      message: "حدث خطأ أثناء حفظ ملف الصورة على الخادم",
    };
  }

  const targetDir =
    options.uploadDir || path.join(process.cwd(), "public", "uploads", "org");
  const resolvedTargetDir = path.resolve(/* turbopackIgnore: true */ targetDir);
  const filePath = path.join(/* turbopackIgnore: true */ resolvedTargetDir, filename);
  if (path.dirname(filePath) !== resolvedTargetDir) return false;

  try {
    await fs.unlink(filePath);
    return true;
  } catch {
    return false;
  }
}
