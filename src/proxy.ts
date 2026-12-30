import { NextResponse, type NextRequest } from "next/server";
import { PIN_COOKIE, pinEnabled, pinToken } from "@/server/pin";

/** Optional PIN gate (RANTANG_PIN). Off by default. */
export async function proxy(request: NextRequest) {
  if (!pinEnabled()) return NextResponse.next();
  const cookie = request.cookies.get(PIN_COOKIE)?.value;
  if (cookie && cookie === (await pinToken())) return NextResponse.next();

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "PIN diperlukan" }, { status: 401 });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/pin";
  url.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except the PIN page, Next internals, the web app manifest (browsers fetch it without
  // cookies) and public static files. The household's own photos (/foto/…) stay behind the PIN.
  matcher: ["/((?!pin|_next/static|_next/image|favicon.ico|icon|apple-icon|manifest\\.webmanifest$|(?!foto/).*\\.(?:svg|png|jpg|jpeg|webp|ico|woff2?)$).*)"],
};
