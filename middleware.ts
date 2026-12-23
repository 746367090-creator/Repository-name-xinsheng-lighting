import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Block aggressive SEO/AI scrapers that crawl the entire sitemap in bursts and
// overload Supabase. Search engines and AI citation crawlers stay allowed.
const BLOCKED_BOTS = /AhrefsBot|SemrushBot|MJ12bot|DotBot|DataForSeoBot|Bytespider|PetalBot|SerpApi|Scrapy/i;
const ALLOWED_BOTS = /Googlebot|Bingbot|GPTBot|CCBot/i;

export async function middleware(request: NextRequest) {
  const ua = request.headers.get("user-agent") || "";
  if (BLOCKED_BOTS.test(ua) && !ALLOWED_BOTS.test(ua)) {
    return new NextResponse("Forbidden", { status: 403, headers: { "X-Robots-Tag": "noindex" } });
  }
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return updateSession(request);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|gif|svg|webp|ico|css|js|txt|xml)$).*)"],
};
