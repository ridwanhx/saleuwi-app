import { cookies } from "next/headers";
import { retrieveSessionUser } from "@/services/auth.service";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  signSessionToken,
  verifySessionToken,
} from "./session-token";

export { SESSION_COOKIE };

// Sesi = cookie httpOnly berisi token bertanda tangan yang hanya memuat ID user.
// Status & role TIDAK disimpan di token: dibaca ulang dari database di setiap request (getSessionUser).
export async function createSession(userId: string) {
  const token = await signSessionToken(userId);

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
  return token ? await verifySessionToken(token) : null;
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
