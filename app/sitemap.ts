import type { MetadataRoute } from "next";
import { getAllPosts, slugify } from "@/lib/posts";
import { PRODUCTS } from "@/lib/products";
import { TOPIC_INFO } from "@/lib/topics";
import { SITE_URL } from "@/lib/site";
import { artKey, coverKey } from "@/components/Art";

// Google only trusts lastmod when it is true, so change a date here when the page's content really changes.
const PAGES: { path: string; updated: string; image?: string }[] = [
  { path: "/services", updated: "2026-12-31", image: "banners/about" },
  { path: "/interview-prep", updated: "2026-12-31", image: "banners/prep" },
  { path: "/practice", updated: "2026-12-31", image: "banners/prep" },
  { path: "/mock-interview", updated: "2026-12-31", image: "banners/prep" },
  { path: "/playground", updated: "2026-12-31", image: "banners/prep" },
  { path: "/products", updated: "2026-12-31", image: "banners/products" },
  { path: "/faq", updated: "2026-12-31", image: "banners/faq" },
  { path: "/about", updated: "2026-12-31", image: "banners/about" },
  { path: "/contact", updated: "2026-12-31", image: "banners/contact" },
  { path: "/privacy-policy", updated: "2026-12-31", image: "banners/privacy" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts();
  const img = (p: string) => [`${SITE_URL}/images/${p}.webp`];
  const newest = (list: typeof posts) => list.map((p) => p.updated ?? p.date).sort().at(-1) ?? "2026-12-31";
  return [
    { url: SITE_URL, lastModified: "2026-12-31" },
    { url: `${SITE_URL}/blog`, lastModified: newest(posts), images: img("banners/blog") },
    ...TOPIC_INFO.map((t) => ({ url: `${SITE_URL}/blog/topic/${t.slug}`, lastModified: "2026-12-31", images: img(`banners/${artKey(t.name)}`) })).filter((_, i) => posts.some((p) => slugify(p.category) === TOPIC_INFO[i].slug)),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated ?? p.date, images: img(`covers/${coverKey(p)}`) })),
    ...PRODUCTS.map((p) => ({ url: `${SITE_URL}/products/${p.slug}`, lastModified: "2026-12-31", images: [SITE_URL + p.image] })),
    ...PAGES.map((p) => ({ url: SITE_URL + p.path, lastModified: p.updated, images: p.image ? img(p.image) : undefined })),
  ];
}
