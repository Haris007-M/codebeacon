---
title: "Next.js App Router vs Pages Router: what to say in an interview"
description: "A clear comparison of the two routers, server components and data fetching, in the way interviewers want to hear it."
date: "2026-10-12"
category: "Next.js"
readTime: "7 min read"
links:
  - "Next.js documentation|https://nextjs.org/docs"
  - "Learn Next.js (free course)|https://nextjs.org/learn"
  - "React Server Components|https://react.dev/reference/rsc/server-components"
---

Most Next.js interviews now include a question about the App Router. Here is a concise way to answer it.

## What is the main difference?

The Pages Router maps files in `pages/` to routes and renders client components by default. The App Router uses the `app/` directory, nested layouts, and **React Server Components by default**, so components render on the server and send no JavaScript to the browser unless you opt in.

Underneath that, the real shift is the mental model. In the Pages Router, a page is a React component that is always hydrated in the browser, and data comes in through special functions that run before it. In the App Router, a component can be a server-only piece of the tree that reads data directly, and only the interactive parts are shipped as JavaScript. That is why the App Router can reduce bundle size and remove many client-side data-fetching waterfalls.

## When do you need "use client"?

Add `"use client"` when a component uses state, effects, event handlers or browser-only APIs. Keep it as low in the tree as possible so the rest stays on the server.

The directive marks a boundary: that file and everything it imports becomes part of the client bundle. It does not mean "client only". Client components are still prerendered to HTML on the server and then hydrated. The server and client split is covered in depth in [React Server Components vs Client Components](/blog/react-server-components-vs-client-components).

## How does data fetching differ?

In the Pages Router you use `getStaticProps` or `getServerSideProps`. In the App Router you simply `await` data inside a server component, and control caching with fetch options and route segment config.

The App Router can fetch at any level of the tree, not only at the page. Each component can fetch what it needs, and you wrap slow ones in `Suspense` to stream them. For writes, you use Server Actions instead of building an API route for every form. Caching defaults for `fetch` changed between Next.js 14 and 15, so set `cache` or `next.revalidate` explicitly and check the docs for your version. The reasoning behind static, dynamic and incremental rendering is in [SSR vs SSG vs ISR in Next.js](/blog/nextjs-rendering-ssr-ssg-isr).

## What are layouts?

A `layout.tsx` wraps its child routes and **does not re-render** when you navigate between them, which keeps state like a sidebar's scroll position.

Layouts nest, so a dashboard layout can sit inside the root layout. In the Pages Router you had a single `_app.tsx` and had to build persistent layouts by hand, usually with a `getLayout` pattern. If you need state to reset on every navigation, the App Router offers `template.tsx`, which creates a fresh instance for each navigation.

## Example: a server component that fetches data

```tsx
// app/posts/page.tsx  (server component by default)
async function getPosts() {
  const res = await fetch("https://api.example.com/posts", { next: { revalidate: 60 } });
  return res.json();
}

export default async function Posts() {
  const posts = await getPosts();
  return <ul>{posts.map((p: { id: number; title: string }) => <li key={p.id}>{p.title}</li>)}</ul>;
}
```

## Example: a small client component

```tsx
"use client";
import { useState } from "react";

export function LikeButton() {
  const [likes, setLikes] = useState(0);
  return <button onClick={() => setLikes(likes + 1)}>Like ({likes})</button>;
}
```

You can import `LikeButton` into the server page above. The page stays on the server and only the button ships JavaScript.

## Folder structure to remember

```text
app/
  layout.tsx        shared wrapper
  page.tsx          the / route
  blog/
    page.tsx        the /blog route
    [slug]/page.tsx dynamic route
```

## Special files in the App Router

Besides `page.tsx` and `layout.tsx`, a route segment can contain files with fixed names that Next.js wires up automatically:

```text
app/dashboard/
  layout.tsx     wrapper for the segment
  page.tsx       the UI for /dashboard
  loading.tsx    shown instantly while the page streams
  error.tsx      error boundary for the segment (must be a client component)
  not-found.tsx  shown when notFound() is called
  route.ts       a Route Handler (API endpoint), instead of page.tsx
```

In the Pages Router you would handle these cases yourself: a custom `_error.js`, manual loading states and files in `pages/api/`. The App Router makes them conventions. A segment cannot have both `page.tsx` and `route.ts` at the same level.

## Example: loading and error states

```tsx
// app/posts/loading.tsx
export default function Loading() {
  return <p>Loading posts...</p>;
}
```

```tsx
// app/posts/error.tsx
"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <p>Something went wrong: {error.message}</p>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

`loading.tsx` automatically wraps the page in a `Suspense` boundary, and `error.tsx` wraps it in an error boundary. This is why `error.tsx` must be a client component: error boundaries rely on client-side React features.

## Example: a Server Action instead of an API route

```tsx
// app/contact/page.tsx
async function send(formData: FormData) {
  "use server";
  const email = formData.get("email");
  // save to a database here
  console.log("received", email);
}

export default function Contact() {
  return (
    <form action={send}>
      <input name="email" type="email" required />
      <button type="submit">Subscribe</button>
    </form>
  );
}
```

The function runs on the server, and the form works even before JavaScript loads. In the Pages Router you would create `pages/api/subscribe.ts` and call it with `fetch`. Always validate and authorize inside a Server Action, because it is a public endpoint under the hood.

## Pages Router versus App Router at a glance

| Topic | Pages Router | App Router |
| --- | --- | --- |
| Directory | `pages/` | `app/` |
| Components | Client by default | Server by default |
| Data | `getStaticProps`, `getServerSideProps` | `await` in components |
| Layouts | `_app.tsx`, manual patterns | Nested `layout.tsx` |
| Loading and errors | Manual | `loading.tsx`, `error.tsx` |
| API | `pages/api` | `route.ts` Route Handlers |
| Head tags | `next/head` | Metadata API |

## Can you use both?

Yes. The two routers can live in the same project, and migration can be gradual, one route at a time. A given URL must be handled by only one of them, so two files cannot resolve to the same path. The Pages Router is still supported, so an existing app does not need an urgent rewrite. For new projects, the App Router is the recommended default.

## Common mistakes

- **Putting `"use client"` at the top of every file.** This throws away the benefit of server components. Push it down to small interactive leaves.
- **Using `useState` or `useEffect` in a server component.** It fails because hooks need the client. Move that part into a client component.
- **Passing functions or class instances from a server to a client component.** Props crossing the boundary must be serializable.
- **Importing a server-only module into a client component.** Secrets and database code can end up in the browser bundle. Keep that code in server files, and consider the `server-only` package as a guard.
- **Calling your own API route from a server component.** Call the data function directly; the extra HTTP hop is unnecessary.
- **Mixing up `getServerSideProps` and server components.** `getServerSideProps` does not work in `app/`.
- **Expecting layouts to receive new props on navigation.** They do not re-render between child routes, so read route-specific data in the page.

## How would you answer in an interview?

**"Why would you choose the App Router over the Pages Router?"**

A good answer: "The App Router uses React Server Components by default, so less JavaScript reaches the browser and data can be fetched directly on the server without extra API layers. It has nested layouts that preserve state, built-in loading and error conventions, streaming with Suspense, and Server Actions for mutations. The trade-off is a steeper learning curve around the server and client boundary and caching rules that have changed between versions. For an existing Pages Router app that works well, I would migrate incrementally rather than rewrite."

Related practice questions are collected in [Next.js interview questions and answers](/blog/nextjs-interview-questions-and-answers).

## Quick revision checklist

- Pages Router: `pages/`, client components, `getStaticProps` and `getServerSideProps`.
- App Router: `app/`, server components by default, `await` data in components.
- `"use client"` marks a client boundary; keep it low in the tree.
- Layouts persist across navigation; `template.tsx` resets on each one.
- `loading.tsx`, `error.tsx`, `not-found.tsx` and `route.ts` are special files.
- Server Actions replace many API routes for mutations; validate input on the server.
- Fetch caching defaults changed between Next.js 14 and 15, so be explicit and check the docs.
- Both routers can coexist, but one URL belongs to only one router.
