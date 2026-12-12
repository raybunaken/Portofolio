import { NextRequest, NextResponse } from "next/server";

// CMS is hidden and locked: /admin does not exist for visitors.
// Content is managed through git. Remove this file to re-enable the CMS.
export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
