import { NextResponse, type NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  if (
    request.nextUrl.searchParams.has("met") &&
    request.nextUrl.searchParams.has("boards")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/api/met2027";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/met2027"],
};
