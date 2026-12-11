---
title: "React Hooks interview questions you should be able to answer"
description: "useState, useEffect, useMemo and useCallback: the questions interviewers ask most, with short, correct answers."
date: "2026-10-20"
category: "React"
readTime: "8 min read"
links:
  - "React docs: Built-in hooks|https://react.dev/reference/react/hooks"
  - "Synchronizing with effects|https://react.dev/learn/synchronizing-with-effects"
  - "You might not need an effect|https://react.dev/learn/you-might-not-need-an-effect"
---

Interviewers use hooks to check whether you understand how React renders, not whether you can recite an API. Here are the questions that come up most.

## The mental model behind every hook answer

Each render of a component is a snapshot. The function runs, and the props, state and functions it creates belong to that one run. When state changes, React calls the function again and you get a new snapshot with new values. Almost every hooks question (stale closures, missing dependencies, effects firing too often) is really a question about which snapshot a piece of code is looking at.

React also remembers hook state by call order, not by name. That is why hooks must be called at the top level of a component or custom hook, never inside `if`, loops or after an early `return`. If the order changed between renders, React would hand a hook the wrong stored value.

If you want the broader picture of rendering first, read [React interview questions and answers](/blog/react-interview-questions-and-answers).

## What is the difference between useMemo and useCallback?

`useMemo` caches a computed **value**. `useCallback` caches a **function**. Both only re-run when their dependencies change, and both are optimizations, not guarantees. Use them when a calculation is expensive or when a stable function reference stops a memoized child from re-rendering.

`useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`. React may also discard cached values in some situations, so your code must stay correct if the function runs again. Neither hook helps if the child it feeds is not wrapped in `React.memo`, because the child re-renders whenever its parent does. The pairing is covered in [React performance optimization](/blog/react-performance-optimization).

```tsx
function Results({ items, query }: { items: string[]; query: string }) {
  // Re-filters only when items or query change, not on unrelated re-renders
  const visible = useMemo(
    () => items.filter((i) => i.toLowerCase().includes(query.toLowerCase())),
    [items, query]
  );
  return <ul>{visible.map((i) => <li key={i}>{i}</li>)}</ul>;
}
```

Version note: the React Compiler (a build-time tool, stable since late 2025) can add this kind of memoization automatically in projects that enable it. Manual `useMemo` and `useCallback` are still valid and still appear in most existing code and interviews, so know them either way.

## Why does useEffect run twice in development?

In React Strict Mode, React mounts, unmounts and remounts components in development to expose effects that are missing cleanup. It does not happen in production. If your effect breaks when run twice, it needs a cleanup function.

The sequence is: effect runs, cleanup runs, effect runs again. A correct effect ends in the same state whether it ran once or in that sequence. Subscriptions should unsubscribe, timers should be cleared and requests should be cancelled or ignored. Strict Mode also renders components twice in development to catch impure render logic. Neither behavior is a bug to work around; removing `<StrictMode>` only hides the problem.

## How do you fix a stale closure in an effect?

A stale closure happens when an effect reads state from an old render. Fix it by adding the value to the dependency array, or by using the functional form of the setter:

```js
setCount((c) => c + 1);
```

Here is the classic broken version, which interviewers like to show:

```tsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + 1); // always sees count = 0
    }, 1000);
    return () => clearInterval(id);
  }, []); // empty array: the effect captured the first render's count

  return <p>{count}</p>;
}
```

The display goes to 1 and stays there. Changing the call to `setCount((c) => c + 1)` fixes it without adding `count` to the array, because the updater receives the latest value from React instead of reading a captured one. For a deeper look at why closures behave this way, see [JavaScript closures and the event loop](/blog/javascript-closures-and-event-loop).

Newer React versions (19.2 and later) add `useEffectEvent`, which lets an effect call a function that always sees the latest props and state without making that function a dependency. Check that your React version includes it before relying on it in an answer.

## When should you avoid useEffect?

Do not use it to derive state from props or state. Calculate the value during render instead. Use effects only to sync with something outside React, such as the network, the DOM or a subscription.

```tsx
// Avoid: extra render and extra state to keep in sync
const [fullName, setFullName] = useState("");
useEffect(() => setFullName(`${first} ${last}`), [first, last]);

// Prefer: derive during render
const fullName = `${first} ${last}`;
```

Other things that do not need an effect: handling a click (put the logic in the event handler), resetting state when a prop changes (give the component a different `key`), and sending a request because the user pressed a button.

## When do you use useRef instead of useState?

Use `useRef` for a value that must survive re-renders but should not cause one, such as a timer id, a previous value or a DOM node. Changing `ref.current` does not trigger a render, and you should not read or write it during rendering for values that affect the output.

```tsx
function Focus() {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current?.focus()}>Focus</button>
    </>
  );
}
```

## When would you choose useReducer over useState?

When the next state depends on the previous one in several different ways, or when many fields change together. A reducer puts all transitions in one pure function, which is easier to test. The trade-offs against context and external libraries are in [state management with useReducer, context and libraries](/blog/react-state-management-usereducer-context-libraries).

## Predict the output

```tsx
function App() {
  const [n, setN] = useState(0);
  function handleClick() {
    setN(n + 1);
    setN(n + 1);
    setN(n + 1);
  }
  return <button onClick={handleClick}>{n}</button>;
}
```

After one click the button shows **1**, not 3. All three calls use the same `n` from this render snapshot (0), so each queues "set to 1". With `setN((x) => x + 1)` three times, the result would be 3, because each updater receives the result of the previous one.

## Common mistakes

- Leaving out dependencies to silence a warning. The warning points at a real stale value. Fix the code, not the lint rule.
- Putting an object or array created in render into a dependency array. A new reference each render makes the effect run every time.
- Mutating state directly (`items.push(x)` then `setItems(items)`). React sees the same reference and may skip the update. Create a new array or object.
- Fetching in an effect without cleanup, so a slow old response can overwrite a newer one.
- Calling hooks conditionally or inside loops.
- Wrapping everything in `useMemo` and `useCallback` by default. Memoization has a cost and only pays off where a render is measurably slow or a memoized child depends on the reference.

## How would you answer in an interview

Start with the one-sentence definition, then explain the render snapshot idea, then give a tiny example. For `useEffect`, say what it synchronizes with, what its dependencies mean ("re-run when any of these change") and what the cleanup undoes. Mention Strict Mode and race conditions unprompted: it shows you have hit these problems in practice-style code, not just read the docs. If you do not know a version-specific detail, say so and describe the behavior you are sure of.

## Practice: fetch data with cleanup

Interviewers love this because it tests effects, cleanup and race conditions together. If the follow-up is about async behavior, [JavaScript promises and async/await questions](/blog/javascript-promises-async-await-interview-questions) covers the underlying model.

```tsx
function User({ id }: { id: string }) {
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/users/${id}`, { signal: controller.signal })
      .then((r) => r.json())
      .then(setUser)
      .catch((e) => e.name !== "AbortError" && console.error(e));
    return () => controller.abort(); // cancels the old request when id changes
  }, [id]);

  return <p>{user ? user.name : "Loading..."}</p>;
}
```

## Practice: write a custom hook

```tsx
function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
```

**Follow-up to expect:** why is the cleanup function needed? Because without it, a fast typist would leave several timers running and old values could win.

## Quick revision checklist

- Each render is a snapshot; closures capture that render's values.
- Hooks run in a fixed order: top level only, no conditions or loops.
- `useMemo` caches a value, `useCallback` caches a function; both are optimizations.
- Strict Mode in development runs effect, cleanup, effect again to expose missing cleanup.
- Use the functional setter (`setX((prev) => ...)`) when the next state depends on the previous one.
- Derive values during render; use effects only to sync with outside systems.
- Always clean up subscriptions, timers and requests.
- `useRef` holds mutable values that should not trigger a render.
