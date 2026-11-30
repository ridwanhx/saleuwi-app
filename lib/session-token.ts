import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "session";
export const SESSION_DAYS = 7;

// Kunci penandatangan sesi: isi AUTH_SECRET di .env (min. 32 karakter), mis. `openssl rand -base64 32`.
function secret(): Uint8Array {
  const value = process.env.AUTH_SECRET ?? "";
  if (value.length < 32) throw new Error("AUTH_SECRET_INVALID");
  return new TextEncoder().encode(value);
}

export async function signSessionToken(userId: string): Promise<string> {
  return await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

/** @returns ID user, atau null bila token rusak, kedaluwarsa, atau ditandatangani kunci lain. */
export async function verifySessionToken(token: string): Promise<string | null> {
  // Di luar try/catch: salah konfigurasi harus terlihat, bukan menyamar menjadi "belum login".
  const key = secret();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
