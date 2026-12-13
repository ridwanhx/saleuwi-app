import assert from "node:assert";
import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";

export const hashNoKk = (noKk: string): string => hashNik(noKk);
export const encryptNoKk = (noKk: string): Uint8Array<ArrayBuffer> => encryptNik(noKk);
export const decryptNoKk = (data: Uint8Array): string => decryptNik(data);

// Kunci 32 byte (hex 64 karakter). Buat: openssl rand -hex 32
function key(name: "NIK_ENC_KEY" | "NIK_HASH_KEY"): Buffer {
  const k = Buffer.from(process.env[name] ?? "", "hex");
  if (k.length !== 32) throw new Error("NIK_KEY_INVALID");
  return k;
}

// HMAC (bukan SHA polos): NIK 16 digit mudah di-brute-force tanpa pepper. Deterministik -> bisa dipakai unique & pencarian.
export const hashNik = (nik: string): string =>
  createHmac("sha256", key("NIK_HASH_KEY")).update(nik).digest("hex");

// AES-256-GCM, format simpan: iv(12) | authTag(16) | ciphertext
export function encryptNik(nik: string): Uint8Array<ArrayBuffer> {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key("NIK_ENC_KEY"), iv);
  const enc = Buffer.concat([c.update(nik, "utf8"), c.final()]);
  return new Uint8Array(Buffer.concat([iv, c.getAuthTag(), enc]));
}

export function decryptNik(data: Uint8Array): string {
  const b = Buffer.from(data);
  const d = createDecipheriv("aes-256-gcm", key("NIK_ENC_KEY"), b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
}

// Self-check: NIK_ENC_KEY=$(openssl rand -hex 32) NIK_HASH_KEY=$(openssl rand -hex 32) npx tsx lib/nik-crypto.ts
if (process.argv[1]?.endsWith("nik-crypto.ts")) {
  const nik = "3215012345678901";
  const enc = encryptNik(nik);
  assert.equal(decryptNik(enc), nik);
  assert.notDeepEqual(encryptNik(nik), enc); // IV acak
  assert.equal(hashNik(nik), hashNik(nik));
  assert.equal(hashNik(nik).length, 64);
  enc[enc.length - 1] ^= 1; // tamper -> GCM harus menolak
  assert.throws(() => decryptNik(enc));
  console.log("nik-crypto OK");
}