import { NextResponse, type NextRequest } from "next/server";

/** Optimistic check only: real authorization happens on the server in every admin page and action. */
export function proxy(request: NextRequest) {
  const hasSession = request.cookies.has("yugma_session");
  const { pathname } = request.nextUrl;
  if (!hasSession && !pathname.startsWith("/admin/login")) {
    const url = new URL("/admin/login", request.url);
    if (pathname !== "/admin") url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
