---
title: "SSR vs SSG vs ISR in Next.js: the interview answer"
description: "Static, server and incremental rendering explained simply, with when to choose each."
date: "2026-10-06"
category: "Next.js"
readTime: "8 min read"
links:
  - "Next.js documentation|https://nextjs.org/docs"
  - "Rendering on the web|https://web.dev/articles/rendering-on-the-web"
  - "Learn Next.js|https://nextjs.org/learn"
---

## The one idea behind all of them

Every rendering strategy answers the same question: **when does the HTML get produced, and who produces it?** With SSG it is produced at build time. With SSR it is produced on the server for every request. With ISR it is produced at build time and then reproduced in the background. With CSR it is produced in the browser. Once you see it this way, the choice becomes a trade-off between speed, freshness and cost.

## SSG (static generation)

Pages are built once at build time and served from a CDN. Fastest option, best for blogs and docs where content changes rarely.

Because the HTML already exists, there is no server work per visitor. Time to first byte is low and the page survives traffic spikes easily. The cost is that content is only as fresh as the last build, and a site with many thousands of pages can have long builds.

## SSR (server-side rendering)

HTML is generated on each request. Use it for personalized or constantly changing data. In the App Router this happens when you use dynamic functions like `cookies()` or set `export const dynamic = "force-dynamic"`.

The server does work for every visitor, so response time includes your data fetching. The upside is that the HTML is always current and can depend on the request: cookies, headers, the URL's search params.

## ISR (incremental static regeneration)

A static page that refreshes in the background after a set time:

```ts
export const revalidate = 60; // seconds
```

You get static speed with fresher content.

### What actually happens with ISR

ISR follows a stale-while-revalidate pattern. Within the 60 seconds, every visitor gets the cached page. After 60 seconds, the next visitor still gets the cached (stale) page, but that request triggers a regeneration in the background. Once the new page is ready, it replaces the old one for everyone after. So one unlucky visitor can see content that is up to a cycle old, and nobody ever waits for a render. The number is a minimum freshness window, not a schedule.

### On-demand revalidation

Waiting for a timer is not always ideal. If an editor publishes a post, you want it live now. Next.js lets you purge the cache from a Server Action or Route Handler:

```ts
// app/actions.ts
"use server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function publishPost(slug: string) {
  // ...save to your database...
  revalidatePath(`/blog/${slug}`); // rebuild this page on next request
  revalidateTag("posts"); // or invalidate everything fetched with this tag
}
```

To use tags, mark the fetch: `fetch(url, { next: { tags: ["posts"] } })`. Time-based and on-demand revalidation can be combined: a long timer as a safety net, plus a purge when data actually changes.

## CSR (client-side rendering)

Data loads in the browser after the page. Fine for private dashboards, but poor for SEO on public content.

The browser first receives a mostly empty shell, then downloads JavaScript, then fetches data, then renders. That chain delays the content users came for, which can hurt metrics like LCP. See [Core Web Vitals explained](/blog/core-web-vitals-explained-lcp-inp-cls) for why that matters.

## How do you choose?

Ask how often the data changes and whether it is user-specific. Public and stable means static, public and changing means ISR, user-specific means SSR or client fetching.

## A quick comparison

| Strategy | HTML produced | Freshness | Server cost per visit | Good for |
| --- | --- | --- | --- | --- |
| SSG | Build time | Until next build | None | Docs, marketing pages |
| ISR | Build time, then in the background | Within your revalidate window | Very low | Catalogs, news lists |
| SSR | Every request | Always current | High | Personalized pages |
| CSR | In the browser | Always current | API only | Private dashboards |

## Example: static pages for each blog post

```tsx
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}
```

Next.js calls this at build time and prerenders one page per returned slug. By default, a slug you did not return is rendered on demand the first time it is requested and then cached. If you want unknown slugs to return a 404 instead, export `dynamicParams = false` from the same route.

## Example: always fresh data

```tsx
export const dynamic = "force-dynamic"; // server-render on every request

export default async function Dashboard() {
  const res = await fetch("https://api.example.com/stats", { cache: "no-store" });
  const stats = await res.json();
  return <pre>{JSON.stringify(stats, null, 2)}</pre>;
}
```

## Example: ISR with revalidation

```tsx
const res = await fetch("https://api.example.com/products", { next: { revalidate: 3600 } });
```

The page is served from cache and quietly rebuilt at most once an hour.

## Example: a page that becomes dynamic by reading the request

```tsx
import { cookies } from "next/headers";

export default async function Account() {
  const cookieStore = await cookies(); // async in Next.js 15
  const theme = cookieStore.get("theme")?.value ?? "light";
  return <p>Your theme is {theme}</p>;
}
```

You never wrote "SSR" here. Reading `cookies()` tells Next.js the output depends on the request, so the route cannot be prerendered and is rendered per request. In Next.js 14, `cookies()` was synchronous; in 15 it returns a promise, so check the docs for the version you use. The same applies to `headers()` and the `searchParams` prop.

## Example: stream slow parts with Suspense

```tsx
import { Suspense } from "react";

export default function Page() {
  return (
    <main>
      <h1>Store</h1>
      <Suspense fallback={<p>Loading recommendations...</p>}>
        <Recommendations />
      </Suspense>
    </main>
  );
}
```

With SSR, a slow query used to block the whole page. Wrapping the slow component in `Suspense` lets the server send the shell first and stream the rest when it is ready. It is one of the best answers to "how do you make SSR faster?". For how server and client components fit in, read [React Server Components vs Client Components](/blog/react-server-components-vs-client-components).

## A caching note you should not memorize blindly

Fetch caching defaults changed between Next.js versions. In Next.js 14, a `fetch` in a server component was cached by default. In Next.js 15, it is not cached by default, and `GET` Route Handlers also changed. Because of this, always state your intent explicitly with `cache: "force-cache"`, `cache: "no-store"` or `next: { revalidate }`, and check the docs for the exact version your project uses. Newer releases also keep evolving caching APIs, so do not state a default in an interview as an eternal fact.

## Pages Router equivalents

If the interviewer mentions the Pages Router, map the ideas like this: `getStaticProps` is SSG, adding `revalidate` to its return value makes it ISR, and `getServerSideProps` is SSR. The concepts are identical; only the API differs. The [App Router vs Pages Router comparison](/blog/nextjs-app-router-vs-pages-router) covers the rest of the differences.

## Common mistakes

- **Treating "SSR" as the default word for anything on the server.** In the App Router, server components can be prerendered at build time. Being on the server does not mean per-request rendering.
- **Accidentally making a page dynamic.** Reading `cookies()`, `headers()` or `searchParams` in a layout can opt the whole route out of static rendering.
- **Setting `revalidate` very low everywhere.** A one-second window is close to SSR in cost, with extra complexity. Use SSR honestly when you need it.
- **Using ISR for user-specific data.** A cached page is shared by everyone. Never put one user's data in it.
- **Fetching public data in the browser out of habit.** It delays content and hides it from the first HTML response.
- **Forgetting that `next dev` behaves differently from production.** Pages are rendered on demand in development, so test caching behaviour with a production build.

## How would you answer in an interview?

**"Explain SSR, SSG and ISR and when you would pick each."**

A strong answer is short and structured: "They differ in when HTML is generated. SSG builds it once and serves it from a CDN, so it is fastest but only as fresh as the last build. SSR builds it per request, so it is always current and can be personalized, but costs server time. ISR is SSG with background regeneration, either on a timer or on demand, so you keep static speed with bounded staleness. I choose by asking whether the data is user-specific and how often it changes. I would also use Suspense to stream slow parts, and I would set caching explicitly rather than rely on defaults, since they changed between Next.js versions."

For more on this style of question, see [Next.js interview questions and answers](/blog/nextjs-interview-questions-and-answers).

## Quick revision checklist

- SSG: HTML at build time, served from a CDN.
- SSR: HTML on every request, needed for personalized or request-dependent data.
- ISR: static page regenerated in the background after the revalidate window.
- Use `revalidatePath` or `revalidateTag` to refresh content on demand.
- Reading `cookies()`, `headers()` or `searchParams` makes a route dynamic.
- `generateStaticParams` prerenders dynamic routes; `dynamicParams = false` returns 404 for the rest.
- Wrap slow components in `Suspense` to stream them.
- Fetch caching defaults differ between Next.js 14 and 15, so be explicit and check the docs.
- CSR suits private, interactive screens, not public content that needs SEO.
