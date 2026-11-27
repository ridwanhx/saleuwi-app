export const NIK_REGEX = /^\d{16}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HAS_HTML_OR_CONTROL_REGEX = /[<>]|[\x00-\x1F\x7F]/;

export function hasUnsafeCharacters(value: string): boolean {
  return HAS_HTML_OR_CONTROL_REGEX.test(value);
}

export function normalizeToE164(phone: string): string {
  if (hasUnsafeCharacters(phone)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  let cleaned = phone.replace(/[\s\-()]/g, "");

  if (cleaned.startsWith("0")) {
    cleaned = "+62" + cleaned.slice(1);
  } else if (cleaned.startsWith("62")) {
    cleaned = "+" + cleaned;
  }

  const e164Regex = /^\+[1-9]\d{6,14}$/;
  if (!e164Regex.test(cleaned)) {
    throw new Error("INVALID_PHONE_FORMAT");
  }

  return cleaned;
}

export function normalizeNik(rawNik: string): string {
  const cleaned = rawNik.trim();
  if (!NIK_REGEX.test(cleaned)) {
    throw new Error("INVALID_NIK_FORMAT");
  }
  return cleaned;
}

export function normalizeEmail(rawEmail: string): string {
  const cleaned = rawEmail.trim().toLowerCase();
  if (hasUnsafeCharacters(cleaned) || !EMAIL_REGEX.test(cleaned)) {
    throw new Error("INVALID_EMAIL_FORMAT");
  }
  return cleaned;
}