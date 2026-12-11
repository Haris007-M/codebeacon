---
title: "JavaScript closures and the event loop, explained for interviews"
description: "Two topics that appear in almost every JavaScript interview, with the explanations that score well."
date: "2026-10-15"
category: "JavaScript"
readTime: "7 min read"
links:
  - "MDN: Closures|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Closures"
  - "MDN: The event loop|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop"
  - "The Modern JavaScript Tutorial|https://javascript.info"
---

## What is a closure?

A closure is a function that remembers the variables from the scope where it was created, even after that scope has finished.

```js
function counter() {
  let n = 0;
  return () => ++n;
}
const next = counter();
next(); // 1
next(); // 2
```

### Why closures work

Every function carries a hidden link to the environment in which it was defined. When `counter()` returns, its local variable `n` would normally be discarded. But the returned arrow function still references `n`, so the engine keeps that variable alive. Each call to `counter()` creates a new environment, so two counters do not share state:

```js
const a = counter();
const b = counter();
a(); a(); // 2
b();      // 1, separate n
```

The closure captures the **variable**, not a copy of its value at that moment. That one detail explains most closure bugs.

### Where closures are used

Closures give you private state, since nothing outside can touch `n` except through the returned function. They also power callbacks, event handlers, memoization, partial application and, in React, the way hooks and handlers see the props and state of the render they were created in.

```js
function createBank(balance) {
  return {
    deposit: (x) => (balance += x),
    getBalance: () => balance,
  };
}
const acct = createBank(100);
acct.deposit(50);
acct.getBalance(); // 150, and `balance` cannot be read directly
```

## Why does a var loop with setTimeout print the same number?

`var` is function-scoped, so every callback shares one variable. Use `let`, which creates a new binding per iteration.

The loop finishes before any timer fires, so by the time the callbacks run, the shared `i` is already `3`. With `let`, each iteration gets its own `i`, and each callback closes over a different one. Before `let` existed, people created a new scope with an immediately invoked function:

```js
for (var i = 0; i < 3; i++) {
  ((j) => setTimeout(() => console.log(j), 0))(i); // 0 1 2
}
```

## How does the event loop work?

JavaScript runs one task at a time on the call stack. Async callbacks wait in queues. When the stack is empty, the loop runs **all microtasks** (promises) first, then the next macrotask (timers, events).

```js
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4); // 1, 4, 3, 2
```

### The pieces, step by step

- **Call stack:** where synchronous code runs. Only one function runs at a time.
- **Web APIs or runtime:** timers, network requests and DOM events are handled outside the stack by the browser (or by Node.js), which then queues a callback.
- **Macrotask queue:** timers (`setTimeout`, `setInterval`), user events and similar callbacks.
- **Microtask queue:** promise reactions (`.then`, `.catch`, `.finally`, code after `await`) and `queueMicrotask`.

The loop takes one macrotask, runs it to completion, then drains the entire microtask queue, including microtasks queued by other microtasks. After that, the browser may render, and then the loop takes the next macrotask. Two consequences follow: `setTimeout(fn, 0)` never means "now", only "after the current task and all microtasks", and a long synchronous function blocks everything, including clicks and rendering. For why blocking hurts the screen, see [how browsers render a page](/blog/how-browsers-render-a-page-reflow-repaint).

## Predict the output

Try this before reading the answer:

```js
console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve()
  .then(() => console.log("C"))
  .then(() => console.log("D"));

(async () => {
  console.log("E");
  await null;
  console.log("F");
})();

console.log("G");
```

The output is `A, E, G, C, F, D, B`.

Why: `A` prints first. The timer is registered for later. The promise callback `C` is queued as a microtask. The async function runs synchronously until its first `await`, so `E` prints; the code after `await` (`F`) is queued as a microtask. Then `G` prints. The stack is empty, so microtasks run in order: `C`, then `F`. Running `C` queues `D`, which is drained in the same pass, so `D` comes next. Only then does the timer's macrotask run and print `B`. Details on promise chaining are in [JavaScript promises and async/await interview questions](/blog/javascript-promises-async-await-interview-questions).

## What is the difference between == and ===?

`==` coerces types before comparing. `===` does not. Prefer `===`.

```js
0 == "0";   // true
0 === "0";  // false
null == undefined;  // true
null === undefined; // false
```

## Example: write a debounce function

```js
function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const onSearch = debounce((q) => console.log("search", q), 300);
```

This is a closure in practice: `timer` lives on between calls.

## Example: run promises in parallel

```js
const [user, posts] = await Promise.all([
  fetch("/api/user").then((r) => r.json()),
  fetch("/api/posts").then((r) => r.json()),
]);
```

Awaiting them one after another would take the sum of both times. `Promise.all` takes only the longer one.

## Example: fix the loop

```js
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0); // 0 1 2
```

## Example: memoize with a closure

```js
function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (cache.has(arg)) return cache.get(arg);
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

const slowSquare = (n) => n * n;
const fastSquare = memoize(slowSquare);
fastSquare(9); // computed
fastSquare(9); // returned from cache
```

The `cache` map is private to the returned function and persists across calls. This simple version only works well for primitive arguments. More patterns like this appear in [JavaScript coding interview problems with solutions](/blog/javascript-coding-interview-problems-with-solutions).

## Example: a microtask starving a timer

```js
let count = 0;
function loop() {
  if (count++ < 3) Promise.resolve().then(loop);
}
loop();
setTimeout(() => console.log("timer"), 0);
console.log("sync done");
```

The output is `sync done`, and then `timer`, but only after every chained microtask has run. If a microtask kept queuing another one forever, the timer would never fire and the page would freeze, because the microtask queue must be empty before the loop moves on. Use `setTimeout` when you deliberately want to yield to the browser.

## Common mistakes

- **Thinking a closure copies values.** It keeps a live reference to the variable, so later changes are visible.
- **Using `var` in loops with async callbacks.** Use `let` or `const`.
- **Believing `setTimeout(fn, 0)` runs immediately.** It runs after the current stack and all pending microtasks.
- **Believing JavaScript runs things in parallel.** Your code runs on one thread; the runtime handles waiting. Workers are the way to get real parallelism.
- **Forgetting that `await` splits a function.** Code after `await` runs later as a microtask.
- **Running heavy loops on the main thread.** This blocks clicks and rendering. Break the work up or move it to a Web Worker.
- **Leaking memory through closures.** A long-lived closure that references a large object keeps it alive. Remove event listeners and clear timers you no longer need.
- **Confusing `this` with scope.** Closures are about variables. How `this` is bound is a separate topic, covered in [this, prototypes and classes](/blog/javascript-this-prototypes-classes-interview-questions).

## How would you answer in an interview?

**"Explain closures and the event loop in a minute."**

A tidy answer: "A closure is a function plus the variables from the scope where it was defined, which it keeps access to after that scope returns. It captures variables by reference, which is why `var` in a loop gives surprising results and why closures work for private state, debounce and memoization. The event loop is how single-threaded JavaScript handles async work. Synchronous code runs on the call stack. Async callbacks wait in queues. When the stack is empty, the engine drains the microtask queue, which holds promise callbacks, and then takes the next macrotask, such as a timer or an event. That is why a resolved promise logs before a zero-delay timeout."

Then offer a short example, like the `1, 4, 3, 2` snippet. For a wider set of practice questions, see [JavaScript interview questions and answers](/blog/javascript-interview-questions-and-answers).

## Quick revision checklist

- A closure is a function plus its surrounding variables; it captures by reference.
- Each call to the outer function creates a fresh, independent environment.
- `var` is function-scoped; `let` and `const` are block-scoped and give a binding per loop iteration.
- Call stack runs sync code; the runtime handles timers, network and events.
- Microtasks (promises, `await`, `queueMicrotask`) are drained fully before the next macrotask.
- `setTimeout(fn, 0)` means "later", not "now".
- Long synchronous work blocks rendering and input.
- `Promise.all` runs independent async work in parallel.
- Use `===` by default; remember `==` coerces types.
