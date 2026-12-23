import { NextResponse } from "next/server";
import { access, privateMode } from "./app/access";
export function proxy(request: Request) {
  const denied = access(request);
  if (denied) return denied;
  const response = NextResponse.next();
  if (privateMode()) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Frame-Options", "DENY");
  }
  return response;
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|manifest.webmanifest|icon-|sw.js|offline.html).*)",
  ],
};
