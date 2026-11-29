import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { retrieveSessionUser } from "@/services/auth.service";

export const SESSION_COOKIE = "session";
const SESSION_DAYS = 7;

// Kunci penandatangan sesi: isi AUTH_SECRET di .env (min. 32 karakter), mis. `openssl rand -base64 32`.
// Dipanggil di luar try/catch verifikasi agar salah konfigurasi tidak menyamar menjadi "belum login".
function secret(): Uint8Array {
  const value = process.env.AUTH_SECRET ?? "";
  if (value.length < 32) throw new Error("AUTH_SECRET_INVALID");
  return new TextEncoder().encode(value);
}

// Sesi = cookie httpOnly berisi token bertanda tangan yang hanya memuat ID user.
// Status & role TIDAK disimpan di token: dibaca ulang dari database di setiap request (getSessionUser).
export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

async function getSessionUserId(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const key = secret();
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null; // token rusak, kedaluwarsa, atau ditandatangani kunci lain
  }
}

/** User yang sedang login (aktif, belum dihapus) beserta role-nya, atau null. */
export async function getSessionUser() {
  const userId = await getSessionUserId();
  return userId ? await retrieveSessionUser(userId) : null;
}

/** Untuk API yang wajib login: lempar UNAUTHENTICATED (401) bila belum login. */
export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
