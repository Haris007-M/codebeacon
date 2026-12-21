---
title: "Frontend developer interview roadmap: what to study and in what order"
description: "A practical, current study plan for frontend interviews: HTML, CSS, JavaScript, React, TypeScript, Git, system design basics, behavioral stories and how to work with AI tools, with a four-week schedule."
date: "2026-10-02"
updated: "2026-12-21"
category: "Frontend"
readTime: "8 min read"
links:
  - "Frontend roadmap|https://roadmap.sh/frontend"
  - "MDN: Learn web development|https://developer.mozilla.org/en-US/docs/Learn_web_development"
  - "web.dev Learn|https://web.dev/learn"
---

Most frontend interview loops test the same layers in roughly the same order: browser fundamentals, JavaScript, a framework, practical tooling, and then how you communicate. Studying in that order matters because each layer depends on the one before it. React questions about re-rendering make little sense if closures and references are shaky, and performance questions make little sense without knowing how the browser renders a page.

This guide explains what to study, why it is in that order, and how to know when you are ready.

## Start with fundamentals

Semantic HTML, the CSS box model, flexbox, grid, and responsive design. Many interviews begin here, and weak basics cost points fast.

Be able to explain, not just use, these ideas: how specificity decides which rule wins, why `box-sizing: border-box` changes width calculations, when to choose flexbox (one dimension) over grid (two dimensions), and why `<button>` is better than a clickable `<div>`. Practise by rebuilding a page layout from a screenshot without copying code. Flexbox vs grid and specificity are the most common CSS interview questions, so rehearse both.

## Master JavaScript next

Scope, closures, `this`, prototypes, promises, async/await and the event loop. Practice explaining each out loud.

Saying an answer out loud exposes gaps that reading never does. A good test: explain why `setTimeout(fn, 0)` runs after a resolved promise callback. The answer involves the microtask queue running before the next macrotask. If you can walk through that order step by step, you understand the event loop well enough for most interviews. Work through [JavaScript interview questions and answers](/blog/javascript-interview-questions-and-answers) and closures and the event loop.

## Then your framework

For React: components, props vs state, hooks, rendering, keys, context and performance. For Next.js: routing, server vs client components and data fetching.

Learn the reasoning behind the rules. Hooks must be called in the same order on every render because React tracks them by position. Keys must be stable so React can match elements between renders. State updates are batched and may be asynchronous, so use the functional form when the new value depends on the old one. For practice questions, see [React interview questions and answers](/blog/react-interview-questions-and-answers).

## Add the tools

Git workflows, TypeScript basics, testing with Jest or Vitest, and how to debug in browser DevTools.

Git questions are common even in junior interviews. You should be comfortable with branching, merge vs rebase, resolving conflicts and recovering with `reflog`, (and `git stash`, `git cherry-pick` and `git revert` for everyday cleanup). A good test is whether you can explain, in one sentence each, merge vs rebase and reset vs revert, and say which one is unsafe on a shared branch. For TypeScript, know types vs interfaces, generics, unions and narrowing. For DevTools, practise the Network panel (throttling, request waterfalls), the Performance panel and breakpoints in the Sources panel.

## Practice the format

Do small coding exercises, build one real project you can walk through in detail, and prepare short stories about problems you solved.

Interviews come in several formats: live coding, take-home tasks, a UI-building round, a system design round and a behavioural round. Practise each one separately. For UI rounds, build a small component (autocomplete, accordion, modal) in a time limit. For behavioural rounds, prepare structured stories using the STAR method: **S**ituation and **T**ask in one or two sentences, then the **A**ction *you* took (not the team), then the measurable **R**esult and what you learned. Prepare five stories (a bug you chased, a disagreement, a deadline, a mistake, something you improved) and rehearse them out loud.

## Accessibility and performance

Know semantic markup, keyboard focus, alt text, and the Core Web Vitals (LCP, INP, CLS). They separate strong candidates from average ones.

You do not need to be an expert, but you should be able to answer "how would you make this dropdown accessible?" (keyboard operation, focus management, ARIA only where native elements are not enough) and "how would you improve a slow page?" (measure first, then address the largest contributor). See web accessibility interview questions and Core Web Vitals explained.

## A four-week plan

- **Week 1:** HTML, CSS layout (flexbox, grid), responsive design, accessibility basics.
- **Week 2:** JavaScript core: closures, promises, array methods, DOM events.
- **Week 3:** React and Next.js: hooks, rendering, routing, data fetching.
- **Week 4:** Git, TypeScript, performance, then mock interviews.

## The plan in more detail: what to practise and how to know you are ready

The table below expands each week with specific practice tasks and a self-check. If you cannot pass the self-check, repeat part of the week before moving on. Moving on with gaps only makes later weeks harder.

| Week | Focus | What to practise | Ready when you can |
| --- | --- | --- | --- |
| 1 | HTML, CSS, accessibility | Rebuild a page layout from a screenshot with grid and flexbox; make it responsive with no horizontal scroll at 320px; tab through it using only the keyboard | Explain specificity, `border-box`, and flex vs grid without notes; fix a layout bug in under five minutes |
| 2 | JavaScript core | Write `debounce`, `throttle` and a simple `Promise.all` from scratch; predict the output order of mixed `setTimeout`, promise and sync code | Explain closures, `this` and the event loop out loud; solve a medium array problem in 20 minutes |
| 3 | React and Next.js | Build a searchable, filterable list with controlled inputs; fetch data with loading and error states; add one custom hook | Explain why a component re-renders; choose between state, context and a server component and say why |
| 4 | Git, TypeScript, performance, mocks | Rebase a feature branch and resolve a conflict; type a reusable component with generics; run Lighthouse on a project and fix one issue | Complete one timed mock interview and review your own weak answers |

If you have more time, stretch this into eight weeks by giving each of the four themes two weeks, using the second week for harder problems and a project. If you have less time, keep the order but cut breadth: skip advanced topics and rehearse the common questions in frontend developer interview questions and answers.

### A simple daily rhythm

A short, repeatable session beats an occasional marathon. One structure that works:

1. 30 minutes reading or watching on the week's topic.
2. 45 minutes writing code without autocomplete help for the key idea.
3. 15 minutes explaining what you built out loud, as if to an interviewer.
4. A short written note of anything you could not explain. Revisit it next session.

## Practice exercises worth doing

```js
// 1. Flatten a nested array
const flat = [1, [2, [3, [4]]]].flat(Infinity); // [1, 2, 3, 4]

// 2. Count word frequency
const count = (s) => s.split(/\s+/).reduce((m, w) => ({ ...m, [w]: (m[w] || 0) + 1 }), {});
```

Once these work, extend them. For the first, write your own recursive `flatten` without `.flat`. For the second, rewrite it with a `Map` and discuss why the spread inside `reduce` creates a new object on every step, which makes it slower on large inputs. Being able to discuss improvements is often worth more than the first working answer. Here are two more to try:

```js
// 3. Debounce: delay a function until calls stop for `ms` milliseconds
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

// 4. Remove duplicates while keeping order
const unique = (arr) => [...new Set(arr)];
```

Debounce is a good example of a closure in practice: `timer` lives in the outer function scope and persists between calls. More problems with solutions are in [JavaScript coding interview problems](/blog/javascript-coding-interview-problems-with-solutions).

## Projects that impress interviewers

A searchable list with filters, a form with validation, and a dashboard that fetches live data. Be ready to explain every decision in each one.

Interviewers usually ask three things about a project: why you chose that structure, what went wrong, and what you would change. Prepare answers about state management choices, error and loading handling, accessibility and testing. A small project you understand fully is stronger than a large one you cannot explain. Keep the code readable, write a short README and make sure it runs from a clean clone.

## Learn how to work with AI tools

Interviewers now ask how you use AI coding assistants, and many teams expect it. Know how to write a clear prompt ([AI prompting for web developers](/blog/ai-prompting-for-web-developers)), how to review generated code before trusting it ([reviewing AI-generated code](/blog/how-to-review-ai-generated-code)) and what the Model Context Protocol is ([MCP explained](/blog/model-context-protocol-mcp-explained-for-frontend-developers)). Also keep up with the framework itself: [what's new in React 19](/blog/whats-new-in-react-19-interview-questions) and [modern CSS features](/blog/modern-css-features-interview-questions).

## Use the practice tools

Reading is not practice. Test yourself with the [flashcards and quiz](/practice), solve problems in the [coding playground](/playground) and rehearse under time pressure with the [mock interview timer](/mock-interview).

## Do not skip system design basics

Even for non-senior roles, expect at least a simple "how would you build this?" question. Practise breaking a UI into components, deciding where state lives, handling data fetching, caching, errors and accessibility, and naming trade-offs. The post on frontend system design interview questions shows how to structure these answers.

## Common mistakes

- Watching tutorials without writing code. Recognition is not recall; interviews test recall.
- Studying a framework before understanding the JavaScript underneath it.
- Memorising answers word for word. Interviewers follow up, and a memorised answer breaks on the first variation.
- Ignoring CSS because it feels easy. Layout questions are common and are often where candidates stall.
- Only practising alone and silently. Speak your reasoning aloud, or practise with another person.
- Building many shallow projects instead of one project you can discuss in depth.
- Skipping accessibility, testing and Git, then being surprised by questions on them.
- Not preparing questions to ask the interviewer about the team, the codebase and how work is reviewed.
- Leaving mock interviews until the last day. Start them in week three at the latest.

## Quick revision checklist

- I can explain specificity, the box model and flex vs grid.
- I can explain closures, `this`, promises and the event loop out loud.
- I can say why a React component re-renders and how keys and hooks work.
- I can use Git for branching, rebasing, conflicts and recovery.
- I know what LCP, INP and CLS measure and one fix for each.
- I can make a basic component keyboard accessible.
- I have one project I can walk through in detail.
- I have prepared behavioural stories and questions to ask.
- I have completed at least one timed mock interview and reviewed it.
