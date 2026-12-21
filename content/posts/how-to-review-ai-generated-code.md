---
title: "How to Review AI-Generated Code: A Checklist for Web Developers"
description: "AI assistants write code that looks right and is sometimes wrong. A practical review checklist for web developers: invented APIs, version mismatches, security holes, missing edge cases, accessibility, fake tests and dependency risks, with code examples."
date: "2026-12-21"
category: "AI & Tools"
readTime: "10 min read"
keywords:
  - "review ai generated code"
  - "ai code review checklist"
  - "ai hallucinated packages"
  - "is ai generated code safe"
  - "ai coding mistakes"
links:
  - "OWASP Top 10|https://owasp.org/www-project-top-ten/"
  - "React docs: You might not need an effect|https://react.dev/learn/you-might-not-need-an-effect"
  - "WCAG quick reference|https://www.w3.org/WAI/WCAG22/quickref/"
  - "MDN: Fetch API|https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch"
---

The dangerous thing about AI-generated code is not that it is bad. It is that it is *convincing*. It is formatted well, named sensibly and commented politely, which lowers your guard. Code that is obviously broken gets fixed. Code that is subtly broken gets merged.

This checklist is for reviewing code from an assistant the way you would review a pull request from a fast, confident new teammate who does not know your product. It pairs with [AI prompting for web developers](/blog/ai-prompting-for-web-developers), which covers how to ask for better code in the first place.

## Step 0: read it before you run it

Read the whole diff, including the files you did not ask it to touch. A common pattern is that the requested change is fine and an unrelated "cleanup" three files away changes behaviour. If a change is too large to read in one sitting, ask for it in smaller steps. Code you cannot review is code you cannot trust.

## 1. Does it use APIs that really exist?

Models predict plausible code, so they sometimes call a method that sounds right but is not real, or use an option from a different library version.

Red flags:

- a method you have never seen on a well-known object;
- an import path that looks slightly off;
- an option that is not in the docs;
- code for a different major version (React 17 patterns, Next.js Pages Router in an App Router project, Tailwind 3 config in a Tailwind 4 project).

**What to do:** open the official documentation for every API you do not already know. The type checker catches many of these for you, which is one more reason to run it.

## 2. Are the dependencies real and necessary?

Assistants sometimes suggest a package that does not exist, and attackers have been known to publish malicious packages under names that models commonly invent. Others suggest a large library for a five-line job.

Before you run `npm install`:

- check that the package exists on the registry, who maintains it, how many downloads it has and when it was last updated;
- ask whether the platform or your existing dependencies already do it;
- check the licence;
- review the lock file diff after installing.

## 3. Does it handle the unhappy paths?

AI-written code is strongest on the happy path. Look for what is missing:

```js
// Looks fine, is not
async function loadUser(id) {
  const res = await fetch(`/api/users/${id}`);
  return res.json();          // fetch does not reject on 404 or 500
}
```

```js
// Better
async function loadUser(id, signal) {
  const res = await fetch(`/api/users/${id}`, { signal });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
```

Ask yourself, for every piece of generated code:

- What if the list is empty? What if there is one item?
- What if the request is slow, fails or returns something unexpected?
- What if the user double-clicks, goes back, or leaves mid-request?
- What if the value is `null`, `undefined`, `0` or an empty string?

## 4. React-specific traps

Frontend code from assistants has recurring problems:

- **`useEffect` for things that are not effects.** Deriving values from props or state in an effect creates extra renders and bugs. Compute them during render instead.
- **Missing cleanup.** Subscriptions, timers and requests without cleanup cause leaks and stale updates.
- **Wrong dependency arrays.** Either missing values (stale closures) or objects recreated every render (infinite loops).
- **State mutation.** `items.push(x); setItems(items)` does not trigger a re-render.
- **Index as key** on lists that reorder.
- **`"use client"` everywhere** in a Next.js App Router project, which gives up the benefit of Server Components.

```jsx
// Subtle bug: a slow response for "sho" can overwrite the one for "shoe"
useEffect(() => {
  fetch(`/api/search?q=${query}`).then(r => r.json()).then(setResults);
}, [query]);

// Fixed: ignore results from outdated effects
useEffect(() => {
  let ignore = false;
  fetch(`/api/search?q=${encodeURIComponent(query)}`)
    .then(r => r.json())
    .then(data => { if (!ignore) setResults(data); });
  return () => { ignore = true; };
}, [query]);
```

More on these in [React interview questions](/blog/react-interview-questions-and-answers).

## 5. Security review

Never skip this for code that touches user input, authentication, payments or data. Look for:

- **XSS:** `dangerouslySetInnerHTML`, `innerHTML` or unsanitised user content in `href` or `src`. See [frontend authentication guide](/blog/frontend-authentication-jwt-sessions-oauth-interview-questions).
- **Secrets:** API keys in frontend code, `NEXT_PUBLIC_` variables holding something private, keys in example files.
- **Auth:** checks that happen only in the UI. Authorization must be enforced on the server.
- **Injection:** SQL or shell commands built by string concatenation.
- **Tokens in `localStorage`**, which any injected script can read. Compare options in [frontend authentication](/blog/frontend-authentication-jwt-sessions-oauth-interview-questions).
- **Disabled safeguards:** `rejectUnauthorized: false`, `cors({ origin: "*" })` with credentials, turned-off linting rules "to make it work".

If the change is security-sensitive, read it line by line and consider asking a second human.

## 6. Accessibility

Generated markup often looks right and works only with a mouse:

- `<div onClick>` instead of `<button>`;
- inputs without labels;
- icon-only buttons without an accessible name;
- missing focus handling in modals and menus;
- colour as the only signal.

Tab through the page with the keyboard and run an automated checker such as axe. Automation finds only part of the issues, so the keyboard test matters. The [modern CSS features](/blog/modern-css-features-interview-questions) lists what to check.

## 7. Performance

- large new dependencies for small features;
- unoptimised images, or `<img>` instead of `next/image` where it matters;
- work done on every render that could be done once;
- huge lists rendered without virtualisation;
- needless client-side JavaScript.

Measure before you accept a performance claim. "This optimisation makes it faster" from an assistant is a hypothesis, not a result. See [React interview questions](/blog/react-interview-questions-and-answers).

## 8. Are the tests real?

Generated tests often pass for the wrong reason.

```js
// Passes no matter what the component does
test("renders", () => {
  render(<Cart items={[]} />);
  expect(true).toBe(true);
});
```

Check that tests:

- assert on behaviour a user can see;
- would fail if the feature broke (temporarily break the code and see);
- do not mock away the very thing they are meant to test;
- cover the edge cases from step 3.

## 9. Does it fit the codebase?

Even correct code can be wrong for your project. Does it follow your naming, folder structure, error-handling and styling conventions? Does it duplicate a helper that already exists? Would a teammate recognise it as belonging here? Code that "works but looks foreign" becomes a maintenance burden quickly.

## 10. Can you explain it?

The final test: could you explain every line to a teammate in a review, and defend the design? If not, ask the assistant to explain the part you do not understand, then check that explanation against the documentation. If the explanation does not hold up, the code probably does not either.

## A fast pre-merge routine

1. Read the full diff.
2. Run the type checker, linter and tests.
3. Open the feature and try the unhappy paths and the keyboard.
4. Verify every unfamiliar API and package.
5. Do a security pass if input, auth or data is involved.
6. Remove anything you did not ask for.
7. Write or fix at least one test that would catch a regression.

## What interviewers look for

Interviewers ask about reviewing AI output to see whether you are a developer who *uses* tools or one who is *used by* them. Strong answers are concrete: you name the failure modes (invented APIs, outdated patterns, missed edge cases, insecure defaults), you describe your checks (diff, types, tests, docs) and you make clear that accountability stays with you. Weak answers are "I trust it for boilerplate" with no mention of verification.

## Quick revision checklist

- Read the whole diff, including files you did not ask it to change.
- Verify unfamiliar APIs and packages against official sources.
- Check empty, error, slow and double-click paths.
- Watch for effect misuse, missing cleanup and state mutation in React.
- Review security by hand wherever input, auth or secrets are involved.
- Tab through the UI and run an accessibility checker.
- Make sure tests fail when the feature is broken.
- Only merge what you can explain.
- Practise the explanation in the [AI for developers flashcards](/practice).
