import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

const LOGIN_PATH = "/auth/login";

const PUBLIC_PAGES = ["/auth"];
const PUBLIC_APIS = ["/api/auth/login", "/api/auth/register", "/api/auth/logout"];
const GUEST_ONLY = ["/auth/login", "/auth/register"];

const isUnder = (pathname: string, bases: string[]) =>
  bases.some((base) => pathname === base || pathname.startsWith(`${base}/`));

// Pemeriksaan "optimistic": hanya tanda tangan & masa berlaku token, TANPA database, supaya murah di setiap request.
export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const loggedIn = !!token && !!(await verifySessionToken(token));

  if (loggedIn && isUnder(pathname, GUEST_ONLY)) {
    const ref = request.headers.get("referer");
    const from = URL.canParse(ref ?? "") ? new URL(ref!) : null;
    const back =
      from && from.origin === request.nextUrl.origin && !isUnder(from.pathname, PUBLIC_PAGES)
        ? from
        : new URL("/", request.url);
    return NextResponse.redirect(back);
  }

  if (isUnder(pathname, PUBLIC_PAGES) || isUnder(pathname, PUBLIC_APIS)) {
    return NextResponse.next();
  }

  if (loggedIn) return NextResponse.next();

  // API: balas JSON 401 (bentuk sama dengan API lain), bukan redirect ke halaman HTML
  if (isUnder(pathname, ["/api"])) {
    return NextResponse.json(
      { status: false, message: "Sesi tidak valid, silakan login kembali" },
      { status: 401 }
    );
  }

  // Halaman: ke login, ingat tujuan semula agar pengguna kembali ke sana setelah masuk
  const target = request.nextUrl.clone();
  // _rsc adalah parameter internal Next, bukan bagian dari alamat tujuan. Query lain dibiarkan utuh.
  if (target.searchParams.has("_rsc")) target.searchParams.delete("_rsc");
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = LOGIN_PATH;
  loginUrl.search = "";
  loginUrl.searchParams.set("next", target.pathname + target.search);
  return NextResponse.redirect(loginUrl);
}

// Lewati file statis. Nilai matcher harus konstanta literal (dianalisis saat build).
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|woff2?)$).*)",
  ],
};
