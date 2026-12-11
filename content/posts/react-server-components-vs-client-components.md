---
title: "React Server Components vs Client Components: interview questions and answers"
description: "What Server Components are, when to use 'use client', how data flows between them, and the mistakes interviewers love to ask about."
date: "2026-12-11"
category: "Next.js"
readTime: "11 min read"
links:
  - "React docs: Server Components|https://react.dev/reference/rsc/server-components"
  - "React docs: 'use client'|https://react.dev/reference/rsc/use-client"
  - "Next.js docs: Server and Client Components|https://nextjs.org/docs/app/building-your-application/rendering/server-components"
  - "Next.js docs: Composition patterns|https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns"
---

React Server Components (RSC) changed where React code runs, and that is why they show up in almost every modern Next.js interview. The questions are rarely about syntax. They test whether you understand what runs on the server, what ships to the browser, and where the boundary between the two sits. This guide walks through the questions in the order interviewers tend to ask them.

## 1. What is a React Server Component?

A Server Component is a React component that renders only on the server. Its code and its dependencies are never sent to the browser. The browser receives the rendered result, not the component function.

Because it runs on the server, a Server Component can read from a database, call an internal API or read a file directly, and it can be `async`:

```tsx
// app/posts/page.tsx  (a Server Component by default in the Next.js App Router)
import { getAllPosts } from "@/lib/posts";

export default async function PostsPage() {
  const posts = await getAllPosts(); // runs on the server only
  return (
    <ul>
      {posts.map((p) => <li key={p.slug}>{p.title}</li>)}
    </ul>
  );
}
```

There is no `useEffect`, no loading state and no client-side fetch. The data is already in the HTML that arrives in the browser.

## 2. What is a Client Component?

A Client Component is a component that is also rendered in the browser and can be interactive. You mark one by putting the `"use client"` directive at the top of the file. Client Components can use state, effects, event handlers and browser-only APIs such as `window` and `localStorage`.

```tsx
"use client";
import { useState } from "react";

export default function LikeButton() {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>{liked ? "Liked" : "Like"}</button>;
}
```

A common wrong answer is "Client Components render only in the browser". They are still pre-rendered to HTML on the server for the first load, then hydrated in the browser so they become interactive.

## 3. Which components are Server Components by default?

In the Next.js App Router, every component is a Server Component unless it has `"use client"` at the top or is imported by a file that does. You opt in to the client, not out of it. This default is deliberate: it keeps JavaScript out of the bundle unless a component actually needs it.

## 4. What can a Server Component do that a Client Component cannot, and the other way around?

| | Server Component | Client Component |
|---|---|---|
| Fetch data directly (database, file system, secrets) | Yes | No (use an API) |
| Use `useState`, `useEffect`, `useReducer` | No | Yes |
| Handle events (`onClick`, `onChange`) | No | Yes |
| Use browser APIs (`window`, `localStorage`) | No | Yes |
| Ship its code to the browser | No | Yes |
| Use `async`/`await` in the component body | Yes | No |

Remember the reason behind each row. Server Components have no browser, so there is no state or events. Client Components run in the browser, so they must never hold secrets.

## 5. What does `"use client"` actually do?

It marks a boundary. The file that contains the directive, and every module it imports, becomes part of the client bundle. You do not need to repeat the directive in each child file. Putting it high in the tree (for example on a whole layout) therefore pulls a large amount of code to the browser, which is the most common performance mistake with RSC.

The practical rule is to push `"use client"` as far down the tree as you can, onto small interactive leaves such as a button, a form field or a dropdown.

## 6. Can a Server Component import a Client Component? Can it go the other way?

A Server Component can import and render a Client Component. That is the normal pattern.

A Client Component cannot import a Server Component, because once code is in the client bundle it cannot call server-only code. But a Client Component can receive a Server Component as `children` or another prop. React renders the Server Component on the server and passes the finished result into the slot:

```tsx
// ClientShell.tsx
"use client";
import { useState } from "react";

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && children}
    </section>
  );
}
```

```tsx
// page.tsx (Server Component)
import ClientShell from "./ClientShell";
import ServerStats from "./ServerStats"; // async Server Component

export default function Page() {
  return (
    <ClientShell>
      <ServerStats />
    </ClientShell>
  );
}
```

This "children as a hole" pattern lets you keep interactive wrappers on the client while the heavy content stays on the server.

## 7. What kind of props can you pass from a Server Component to a Client Component?

Props must be serializable, because they cross the server-to-client boundary as data. Strings, numbers, booleans, plain objects, arrays, `Date` in recent versions, and other Server Components (as JSX) work. Functions, class instances and anything with methods do not. The exception is a Server Action, which is a function that React handles specially (see below).

A typical error message you will see when you break this rule is "Functions cannot be passed directly to Client Components". Mentioning that you know the cause gets you easy credit.

## 8. How do you share state or context across the boundary?

React Context needs a Client Component, since context relies on state and the client runtime. The usual approach is a small provider component marked `"use client"` that wraps `children`:

```tsx
"use client";
import { createContext, useContext, useState } from "react";

const ThemeContext = createContext<{ dark: boolean; toggle: () => void } | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  return <ThemeContext.Provider value={{ dark, toggle: () => setDark((d) => !d) }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
};
```

You then render the provider in a layout. Because `children` are passed through, the pages below it can still be Server Components.

## 9. How does data fetching differ from the old `useEffect` approach?

With `useEffect`, the browser downloads the JavaScript, renders, then starts the request, so the user sees a loading state before content appears. With Server Components, the request runs during rendering on the server, close to the data, and the HTML arrives with content.

Other benefits worth naming:

- **Fewer round trips.** The server can fetch several things in parallel and send one response.
- **No API layer needed for reads.** You can query your data source directly.
- **Secrets stay server-side.** API keys never appear in the browser.
- **Smaller bundles.** Libraries used only on the server, such as a Markdown parser, are not shipped.

A good follow-up point: start independent requests together with `Promise.all`, otherwise `await` calls run one after another and create a waterfall.

```tsx
const [user, posts] = await Promise.all([getUser(id), getPosts(id)]);
```

## 10. What is streaming and how does Suspense fit in?

Streaming lets the server send the page in pieces. You wrap a slow Server Component in `<Suspense>` with a fallback, and React sends the rest of the page immediately and fills the slow part in when it is ready.

```tsx
import { Suspense } from "react";

export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>
      <Suspense fallback={<p>Loading revenue...</p>}>
        <Revenue /> {/* slow async Server Component */}
      </Suspense>
    </>
  );
}
```

In Next.js a `loading.tsx` file gives you the same effect for a whole route segment. The point to make in an interview is that one slow query no longer blocks the entire page.

## 11. What are Server Actions?

A Server Action is an async function marked with `"use server"` that runs on the server but can be called from a form or event handler in the browser. Next.js turns the call into a network request for you.

```tsx
// app/actions.ts
"use server";
export async function subscribe(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  // validate on the server, then save
}
```

```tsx
// a form that works even before hydration
import { subscribe } from "./actions";
export default function Form() {
  return (
    <form action={subscribe}>
      <input name="email" type="email" required />
      <button>Subscribe</button>
    </form>
  );
}
```

Say clearly that Server Actions are public endpoints. You must validate input and check authorization inside them, exactly as you would in an API route. Treating them as "internal functions" is a security mistake.

## 12. How does caching and revalidation work?

Caching behaviour has changed between Next.js versions, so do not memorize a fixed rule. State the idea and mention that you would check the docs for the version in use. The ideas that stay stable:

- A page that does not use per-request data can be **statically rendered** at build time and served from a CDN.
- Data can be **revalidated** after a time interval (incremental regeneration) or **on demand** after a change, for example by calling `revalidatePath` or `revalidateTag` from a Server Action.
- Reading request-specific data such as cookies or headers makes a route **dynamic**, so it renders per request.

For the full picture of rendering modes, see our guide to [SSR, SSG and ISR in Next.js](/blog/nextjs-rendering-ssr-ssg-isr).

## 13. What mistakes do developers make with Server and Client Components?

These come up repeatedly in code reviews and interviews:

1. **Adding `"use client"` to everything.** It works, but you lose the bundle savings and the direct data access.
2. **Importing a server-only module into a Client Component.** Use the `server-only` package to make this fail at build time instead of leaking code.
3. **Passing a non-serializable prop** such as a function or class instance.
4. **Sequential awaits** that create a data waterfall.
5. **Putting secrets in a `NEXT_PUBLIC_` variable.** Anything with that prefix is sent to the browser.
6. **Using browser APIs in a Server Component.** `window` does not exist on the server.
7. **Forgetting that a Client Component still renders on the server first,** so reading `window` during render causes a hydration error. Read it inside `useEffect` instead.

## 14. When would you still choose a Client Component?

Use a Client Component when the component needs interactivity (state, events), browser APIs, or a library that depends on them (charts, drag and drop, rich-text editors, animation libraries). A good answer sounds like: "Server by default, client where interaction requires it, and keep the client part small."

## 15. How would you structure a page that mixes both?

Think in terms of a static shell with interactive islands. For example, a product page:

- The page itself is a Server Component that fetches the product and reviews.
- The product description and specs are rendered on the server.
- An `AddToCartButton` and an image gallery are small Client Components.
- The reviews list sits inside `<Suspense>` so a slow query does not block the buy button.

This structure gives you fast first paint, a small bundle and working interactivity where it matters.

## Quick revision checklist

- Server Components run only on the server, can be `async`, and send no JavaScript for themselves.
- Client Components use `"use client"`, run on the server for first render and in the browser for interactivity.
- Put `"use client"` on small leaf components, not on layouts.
- Props across the boundary must be serializable.
- A Client Component can render Server Components passed as `children`.
- Use `Suspense` to stream slow sections; use `Promise.all` to avoid waterfalls.
- Treat Server Actions like public API endpoints: validate and authorize.
- Never put secrets in `NEXT_PUBLIC_` variables.

If you are also preparing the broader Next.js topics, continue with [Next.js interview questions and answers](/blog/nextjs-interview-questions-and-answers) and the comparison of the [App Router and Pages Router](/blog/nextjs-app-router-vs-pages-router).
