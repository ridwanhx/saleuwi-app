import crypto from "node:crypto";
import path from "node:path";

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024; // 2 MB

export const ALLOWED_ATTACHMENT_MIMES = new Map<string, string>([
  ["application/pdf", ".pdf"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function normalizeAttachmentId(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned || !UUID_REGEX.test(cleaned)) {
    throw new Error("INVALID_ATTACHMENT_ID");
  }
  return cleaned;
}

export function sanitizeOriginalName(rawName: string): string {
  const base = path.basename(rawName || "document").replace(/[^\w.\-() ]+/g, "_");
  return base.slice(0, 255) || "document";
}

export function buildStorageKey(mimeType: string): string {
  const ext = ALLOWED_ATTACHMENT_MIMES.get(mimeType) ?? "";
  const now = new Date();
  const ym = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${ym}/${crypto.randomUUID()}${ext}`;
}

export function sha256Hex(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}