import { NextResponse, type NextRequest } from "next/server";
import { TOPIC_INFO } from "@/lib/topics";

// The blog used to filter with ?topic=. Those URLs were duplicates of /blog, so Google would not index them.
// Each topic now has its own page and the old links are sent there with one clean redirect.
export const config = { matcher: ["/blog", "/topics/:path*"] };

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const old = pathname.startsWith("/topics");
  const topic = old ? pathname.split("/")[2] : searchParams.get("topic");
  if (!old && topic === null) return NextResponse.next();
  const known = TOPIC_INFO.some((t) => t.slug === topic);
  return NextResponse.redirect(new URL(known ? `/blog/topic/${topic}` : "/blog", req.url), 308);
}
