---
title: "React performance optimization: questions and answers"
description: "Memoization, re-renders, code splitting and lists: how to answer performance questions with substance."
date: "2026-10-10"
category: "React"
readTime: "8 min read"
links:
  - "React: memo|https://react.dev/reference/react/memo"
  - "React: Render and commit|https://react.dev/learn/render-and-commit"
  - "Core Web Vitals|https://web.dev/articles/vitals"
---

## What does "slow" mean in React?

Performance problems in React fall into two groups. The first is **runtime slowness**: typing lags, a click takes too long to respond, a list janks while scrolling. This usually comes from too much work during rendering. The second is **load slowness**: the page takes too long to show or become interactive, usually because too much JavaScript is downloaded and run. Naming which group you are in is the first step of a good answer, because the fixes are different. The user-facing metrics for both are covered in [Core Web Vitals explained](/blog/core-web-vitals-explained-lcp-inp-cls).

## How do you find a performance problem first?

Measure before optimizing. Use the React DevTools Profiler to see which components re-render and why, and Lighthouse for page-level metrics.

In the Profiler, record an interaction, then look at the flame chart for components that took long or rendered when nothing they use changed. Turn on "Record why each component rendered" to see whether props, state or context caused it. Always profile a production build for timing numbers, because development mode is slower and adds extra checks.

## When does a component re-render?

When its state changes, when its parent re-renders, or when a context it consumes changes.

The second rule surprises people: a child re-renders when its parent does, even if its props are identical. That is the default and it is usually fine, because rendering is just calling a function and comparing the output. Re-rendering is not the same as updating the DOM. React only changes the DOM nodes whose output actually differs, so a re-render that produces the same output is cheap. It only becomes a problem when the render itself is expensive or happens very often. For how the browser then handles those DOM changes, see [how browsers render a page](/blog/how-browsers-render-a-page-reflow-repaint).

## What do React.memo, useMemo and useCallback do?

`React.memo` skips re-rendering when props are unchanged. `useMemo` caches a value and `useCallback` caches a function, which keeps props stable for memoized children.

`React.memo` compares props with a shallow check (`Object.is` on each prop). Strings and numbers compare by value, but objects, arrays and functions compare by reference, so a new `{}` or `() => {}` created in the parent's render counts as a change. That is the whole reason `useMemo` and `useCallback` exist in performance discussions: they keep references stable so `memo` can do its job. Memoization is also not free, since React must store and compare the previous props, so use it where a render is measurably costly.

Version note: the React Compiler can apply this kind of memoization automatically at build time in projects that opt in. It does not remove the need to understand why re-renders happen, and manual memoization remains valid.

## How do you speed up long lists?

Use stable `key` values (not array index for changing lists) and virtualize large lists so only visible rows render.

Keys let React match items between renders. With index keys, inserting an item at the top makes every row look different from before, so rows re-render and local state (like a focused input) can attach to the wrong row. Use a stable id from your data. Virtualization libraries such as TanStack Virtual or react-window render only the rows in the viewport, so a list of 10,000 items keeps a small, constant DOM size.

## How do you reduce bundle size?

Split code with `React.lazy` and `Suspense`, or `next/dynamic` in Next.js, and load heavy libraries only where needed.

Good split points are routes, modals, charts, editors and anything behind a tab. Also check what you import: a bundle analyzer shows which dependencies are largest. In frameworks that support Server Components, moving non-interactive components to the server keeps their code out of the client bundle entirely; see [Server Components vs Client Components](/blog/react-server-components-vs-client-components).

## Does moving state down help?

Yes. Keep state in the smallest component that needs it so fewer components re-render.

## Example: memoizing a child

```tsx
const Row = React.memo(function Row({ name, onSelect }: { name: string; onSelect: (n: string) => void }) {
  return <li onClick={() => onSelect(name)}>{name}</li>;
});

function List({ names }: { names: string[] }) {
  const onSelect = useCallback((n: string) => console.log(n), []);
  return <ul>{names.map((n) => <Row key={n} name={n} onSelect={onSelect} />)}</ul>;
}
```

Without `useCallback`, `onSelect` is a new function every render and `memo` would not help.

## Example: lazy load a heavy component

```tsx
const Chart = React.lazy(() => import("./Chart"));

<Suspense fallback={<p>Loading chart...</p>}>
  <Chart />
</Suspense>
```

## Example: state moved down

Keep a search input's state inside the search component instead of the page. Typing then re-renders only that component, not the whole page.

Here is the same idea as code. In the first version every keystroke re-renders `Page` and everything under it:

```tsx
function Page() {
  const [query, setQuery] = useState("");
  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ExpensiveReport />
    </>
  );
}
```

Moving the state into its own component isolates the updates:

```tsx
function SearchBox() {
  const [query, setQuery] = useState("");
  return <input value={query} onChange={(e) => setQuery(e.target.value)} />;
}

function Page() {
  return (
    <>
      <SearchBox />
      <ExpensiveReport />
    </>
  );
}
```

If the state must stay in the parent, a second technique is to pass the expensive part as `children`. Elements created by a higher parent keep the same reference, so React can skip them when the wrapper re-renders:

```tsx
function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>Toggle</button>
      {open && <p>Menu</p>}
      {children} {/* not re-created when open changes */}
    </div>
  );
}
```

## Example: keep urgent updates responsive

When a filter over a large list makes typing lag, React 18 lets you mark the expensive update as non-urgent:

```tsx
function Search({ items }: { items: string[] }) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  const results = useMemo(
    () => items.filter((i) => i.includes(deferredQuery)),
    [items, deferredQuery]
  );

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>{results.map((r) => <li key={r}>{r}</li>)}</ul>
    </>
  );
}
```

The input updates immediately with `query`. The list uses `deferredQuery`, which React updates in a lower-priority render that can be interrupted by new typing. `useTransition` does the same job when you control the code that sets state. Neither makes the work itself faster; they keep the interface responsive while it runs.

## Common mistakes

- Optimizing without measuring. You may speed up code that was never slow and add complexity for nothing.
- Wrapping a child in `React.memo` but passing it a new object, array or inline function on every render, so the memo never hits.
- Using array index as `key` in lists that can be reordered, filtered or inserted into.
- Putting fast-changing values (a mouse position, a timer) in a context that many components read. Every consumer re-renders on every change. Split the context, or keep the value in a place that only the needing components subscribe to. See [state management with useReducer, context and libraries](/blog/react-state-management-usereducer-context-libraries).
- Doing heavy calculation directly in render on every update instead of caching it with `useMemo` or moving it out of the render path.
- Lazy loading everything, which creates many small requests and loading spinners. Split at meaningful boundaries.
- Judging performance from a development build.

## How would you answer in an interview

A strong answer has a fixed shape. State the symptom, say how you would measure it (Profiler, Lighthouse, browser performance panel), identify the cause (unneeded re-render, expensive render, large bundle, too many DOM nodes), apply the smallest matching fix, and measure again. Then give the matching tools: moving state down or `children` for needless re-renders, `memo` plus stable props for costly children, `useMemo` for expensive calculations, virtualization for long lists, `lazy` for bundle size, and `useDeferredValue` or `useTransition` for input lag. Ending with "and I would confirm the improvement in the Profiler" shows you treat performance as a measurement problem. For more general React questions, see [React interview questions and answers](/blog/react-interview-questions-and-answers).

**Rule to say in interviews:** measure first, optimize the slow part, then measure again.

## Quick revision checklist

- Rendering is calling your component; a re-render is not automatically a DOM update.
- A component re-renders on its own state change, a parent render, or a consumed context change.
- `React.memo` uses a shallow prop comparison; objects and functions need stable references.
- Move state down, or pass expensive parts as `children`, before reaching for memoization.
- Use stable ids as keys, and virtualize very long lists.
- Split bundles with `React.lazy`, `Suspense` or `next/dynamic` at routes and heavy widgets.
- `useDeferredValue` and `useTransition` keep input responsive during slow renders.
- Profile a production build and re-measure after each change.
