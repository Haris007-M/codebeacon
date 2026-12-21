---
title: "What's New in React 19: Features and Interview Questions"
description: "React 19 explained for interviews: Actions, useActionState, useFormStatus, useOptimistic, the use API, ref as a prop, metadata tags, ref cleanup, removed APIs and the React Compiler, with code examples and short answers."
date: "2026-12-21"
category: "React"
readTime: "11 min read"
keywords:
  - "react 19 new features"
  - "react 19 interview questions"
  - "useactionstate"
  - "useoptimistic"
  - "react use hook"
  - "react compiler"
links:
  - "React 19 release post|https://react.dev/blog/2024/12/05/react-19"
  - "React docs: useActionState|https://react.dev/reference/react/useActionState"
  - "React docs: useOptimistic|https://react.dev/reference/react/useOptimistic"
  - "React docs: use|https://react.dev/reference/react/use"
  - "React Compiler|https://react.dev/learn/react-compiler"
---

React 19 became stable in December 2024, and by now it is the version most new projects start on. Interviewers use it to check whether your knowledge is current. You do not need to memorise release notes. You need to know the *problems* each feature solves and be able to say when you would use it.

This guide goes through the changes that come up most, with short answers you can say out loud. For the fundamentals, see [React interview questions and answers](/blog/react-interview-questions-and-answers) and [React interview questions](/blog/react-interview-questions-and-answers). Always confirm details against the [official React 19 post](https://react.dev/blog/2024/12/05/react-19), since the docs are the source of truth.

## 1. What are Actions in React 19?

An **Action** is an async function you pass to a form or a transition so React manages the pending state, errors and updates for you. Before, you wrote `isLoading`, `error` and `try/catch` state by hand for every form submit. Now you can pass a function to `<form action={...}>` and React tracks the submission.

```jsx
async function saveName(formData) {
  const name = formData.get("name");
  await fetch("/api/name", { method: "POST", body: name });
}

function NameForm() {
  return (
    <form action={saveName}>
      <input name="name" />
      <button>Save</button>
    </form>
  );
}
```

Form fields are reset automatically after a successful action. The same idea works with `startTransition` for non-form events.

## 2. What does `useActionState` do?

`useActionState` wraps an action and gives you its latest result and a pending flag. It replaces the common pattern of separate `useState` calls for result, error and loading.

```jsx
import { useActionState } from "react";

function Signup() {
  const [error, submit, isPending] = useActionState(async (prev, formData) => {
    const res = await fetch("/api/signup", { method: "POST", body: formData });
    return res.ok ? null : "Could not sign up";
  }, null);

  return (
    <form action={submit}>
      <input name="email" type="email" required />
      <button disabled={isPending}>{isPending ? "Saving..." : "Sign up"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

Read it as: `[latestResult, actionToUse, isPending]`. The first argument to your function is the previous result, then the form data.

## 3. What is `useFormStatus`?

`useFormStatus` (from `react-dom`) lets a component *inside* a form read the form's pending status without prop drilling, which is useful for a reusable submit button.

```jsx
import { useFormStatus } from "react-dom";

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button disabled={pending}>{pending ? "Sending..." : "Send"}</button>;
}
```

It must be rendered inside the `<form>` whose status it reads.

## 4. What is `useOptimistic`?

`useOptimistic` shows the expected result of an action immediately, and React reverts to the real state when the action finishes (or fails). It makes interfaces feel instant, like a message appearing the moment you press send.

```jsx
import { useOptimistic } from "react";

function Todos({ todos, addTodo }) {
  const [optimistic, addOptimistic] = useOptimistic(
    todos,
    (current, text) => [...current, { id: "temp", text, sending: true }]
  );

  async function action(formData) {
    const text = formData.get("text");
    addOptimistic(text);      // show it now
    await addTodo(text);      // real update; UI reconciles when it finishes
  }

  return (
    <>
      <form action={action}><input name="text" /><button>Add</button></form>
      <ul>{optimistic.map((t) => <li key={t.id} style={{ opacity: t.sending ? 0.5 : 1 }}>{t.text}</li>)}</ul>
    </>
  );
}
```

The trade-off: you must handle the failure case, because the optimistic item disappears if the request fails. Tell the user what happened.

## 5. What is the `use` API, and how is it different from a hook?

`use` reads a resource, a **Promise** or a **Context**, during render. Unlike hooks, it can be called inside conditions and loops.

```jsx
import { use, Suspense } from "react";

function Comments({ commentsPromise }) {
  const comments = use(commentsPromise);   // suspends until resolved
  return comments.map((c) => <p key={c.id}>{c.text}</p>);
}

// parent
<Suspense fallback={<p>Loading...</p>}>
  <Comments commentsPromise={fetchComments()} />
</Suspense>
```

Two important rules: create the promise **outside** the component that reads it (or receive it from a Server Component or a cache), because creating a new promise every render causes an endless loop, and wrap it in `<Suspense>` and an error boundary for loading and error states.

## 6. What changed with `ref` and `forwardRef`?

In React 19, function components receive `ref` as a normal prop, so `forwardRef` is no longer needed for new code.

```jsx
function TextInput({ ref, ...props }) {
  return <input ref={ref} {...props} />;
}
```

`forwardRef` still works for now but is expected to be deprecated, so interviewers like to hear you know the new way. Refs also support **cleanup functions**: the function you return from a ref callback runs when the element is removed.

## 7. How do metadata tags work now?

You can render `<title>`, `<meta>` and `<link>` tags inside any component, and React hoists them into the document `<head>`. This removes the need for a library just to set a page title in many client-rendered apps.

```jsx
function BlogPost({ post }) {
  return (
    <article>
      <title>{post.title}</title>
      <meta name="description" content={post.summary} />
      <h1>{post.title}</h1>
    </article>
  );
}
```

Frameworks such as Next.js have their own Metadata API, which is still what you use there.

## 8. What other smaller changes should you know?

- **Context as a provider.** You can render `<ThemeContext value="dark">` directly instead of `<ThemeContext.Provider>`.
- **Better error reporting.** Hydration errors show a clearer diff, and errors are reported once.
- **Custom Elements support.** React 19 passes the Custom Elements test suite, so web components work more naturally.
- **Preloading APIs** such as `preload` and `preinit` help you load fonts, styles and scripts earlier.
- **Stylesheet and async script support** with ordering handled by React.

## 9. What was removed or deprecated?

These are good "migration" answers:

- `ReactDOM.render` and `ReactDOM.hydrate` are removed, so use `createRoot` and `hydrateRoot`.
- `propTypes` checks and `defaultProps` for function components are removed. Use TypeScript and default parameters.
- String refs and legacy Context (`contextTypes`) are removed.
- `react-test-renderer/shallow` is removed; use React Testing Library.

```jsx
// Before
function Button({ size }) { /* ... */ }
Button.defaultProps = { size: "md" };

// After
function Button({ size = "md" }) { /* ... */ }
```

Upgrade tools and codemods exist, so run the official upgrade guide and codemods rather than editing by hand.

## 10. What is the React Compiler, and does it replace `useMemo`?

The React Compiler is a **build-time tool** that analyses your components and adds memoization automatically where it is safe, so you often do not need to write `useMemo`, `useCallback` or `React.memo` by hand. It is separate from React 19 itself and you opt in through your build setup.

It does not make manual memoization wrong. It means the *default* changes from "memoize carefully" to "write plain, pure components, measure, then optimise the remaining hot spots". Code must follow the Rules of React (pure rendering, no mutation of props or state) for the compiler to work correctly. See [React interview questions](/blog/react-interview-questions-and-answers) for how to measure first.

## 11. How does React 19 relate to Server Components and Next.js?

Server Components and Server Actions (`"use server"`) are stable features in React 19 that frameworks build on. Actions map neatly onto them: a form can call a server function directly. If you use the Next.js App Router, you are already on a React version with these features. Read more in [Server vs Client Components](/blog/react-server-components-vs-client-components).

## What interviewers look for

- **Problem, then feature.** "Actions remove the boilerplate of pending and error state for async updates" beats listing API names.
- **Trade-offs.** `useOptimistic` needs a failure plan. `use` needs a stable promise and Suspense.
- **Migration awareness.** Knowing what was removed shows you have actually upgraded something.
- **Honesty.** If you have not used a feature in production, say so and explain how you would learn it. Check the docs and mention the version you target.

## Quick revision checklist

- Actions: async functions passed to forms or transitions; React tracks pending, error and reset.
- `useActionState` returns `[result, action, isPending]`; `useFormStatus` reads the parent form's status.
- `useOptimistic` shows the expected state instantly and reverts on failure.
- `use` reads a Promise or Context during render, even inside conditions; keep promises stable and use Suspense.
- `ref` is a regular prop for function components; ref callbacks can return cleanup.
- `<title>`, `<meta>` and `<link>` can be rendered anywhere and are hoisted to `<head>`.
- Removed: `ReactDOM.render`, `propTypes`, function `defaultProps`, string refs.
- The React Compiler memoizes automatically at build time but needs pure components.
- Test yourself with the [React flashcards](/practice).
