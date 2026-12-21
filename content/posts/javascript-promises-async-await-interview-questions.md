---
title: "JavaScript Promises and async/await: interview questions and answers"
description: "Promise states, chaining, error handling, Promise.all vs allSettled, async/await pitfalls and the output-prediction puzzles interviewers set."
date: "2026-12-11"
updated: "2026-12-21"
category: "JavaScript"
readTime: "12 min read"
links:
  - "MDN: Using Promises|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"
  - "MDN: async function|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function"
  - "MDN: Promise combinators|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise#promise_concurrency"
  - "javascript.info: Promises, async/await|https://javascript.info/async"
---

Asynchronous JavaScript is one of the most reliable interview topics, because it tests three things at once: how the language works, how you handle errors, and whether you can reason about the order in which code runs. This guide covers the questions in a sensible order, from the basics to the puzzles. If you want the engine-level view first, read [JavaScript interview questions](/blog/javascript-interview-questions-and-answers).

## 1. What is a Promise?

A Promise is an object that represents the eventual result of an asynchronous operation. It is always in one of three states:

- **pending**: the operation has not finished yet.
- **fulfilled**: it finished and produced a value.
- **rejected**: it failed and produced a reason (usually an `Error`).

Once a Promise is fulfilled or rejected it is **settled**, and it never changes again. You attach handlers with `.then()`, `.catch()` and `.finally()`.

```js
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(500).then(() => console.log("half a second later"));
```

## 2. Why do Promises exist? What problem did they solve?

Before Promises, async code used callbacks. Callbacks nest quickly ("callback hell"), error handling is repeated at every level, and it is hard to run steps in sequence or in parallel. Promises give you a value you can pass around, chain with `.then()`, and handle errors for in one place.

## 3. How does Promise chaining work?

Every `.then()` returns a new Promise. If the handler returns a plain value, the next Promise fulfills with it. If it returns another Promise, the chain waits for it. If it throws, the next Promise rejects.

```js
fetch("/api/user")
  .then((res) => res.json())          // returns a Promise, chain waits
  .then((user) => user.name)          // returns a string
  .then((name) => console.log(name))
  .catch((err) => console.error("failed:", err));
```

A frequent beginner bug is forgetting to `return` inside a `.then()`. The next step then receives `undefined` and runs before the work finishes.

## 4. How do you handle errors in Promises?

Use `.catch()` at the end of a chain, or `try/catch` with `await`. A rejection or a thrown error inside any step skips the remaining `.then()` handlers and goes to the nearest `.catch()`.

```js
Promise.resolve()
  .then(() => { throw new Error("boom"); })
  .then(() => console.log("skipped"))
  .catch((e) => console.log("caught:", e.message)) // caught: boom
  .finally(() => console.log("always runs"));
```

If a Promise rejects and nothing handles it, the browser logs an "unhandled promise rejection", and in Node.js recent versions terminate the process by default. Interviewers like to hear that you never leave a Promise without error handling.

## 5. What is the difference between `.catch()` and the second argument of `.then()`?

`promise.then(onFulfilled, onRejected)` handles an error from `promise` itself but not an error thrown inside `onFulfilled`. `promise.then(onFulfilled).catch(onRejected)` handles both. The second form is almost always what you want.

## 6. What does `async/await` do?

`async/await` is syntax on top of Promises. An `async` function always returns a Promise. Inside it, `await` pauses the function until a Promise settles, then gives you its value or throws its rejection reason.

```js
async function getUserName(id) {
  try {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const user = await res.json();
    return user.name;
  } catch (err) {
    console.error("could not load user", err);
    throw err; // let the caller decide what to do
  }
}
```

Important: `await` pauses only the async function, not the whole program. Other code keeps running.

## 7. Does `fetch` reject on a 404 or 500 response?

No. `fetch` rejects only when the request itself fails, such as a network error. A 404 or 500 still resolves, with `response.ok` set to `false`. That is why the example above checks `res.ok`. This is one of the most common real-world bugs and a popular interview question.

## 8. What is the difference between running things in sequence and in parallel?

`await` inside a loop or one after another runs the operations one at a time:

```js
// sequential: total time = a + b
const a = await getA();
const b = await getB();
```

If the two calls do not depend on each other, start them together:

```js
// parallel: total time = max(a, b)
const [a, b] = await Promise.all([getA(), getB()]);
```

Another version of the same mistake is `array.forEach(async (x) => { await ... })`. `forEach` does not wait for the callbacks, so the code after it runs too early. Use `for...of` with `await` for sequence, or `Promise.all(array.map(...))` for parallel.

## 9. What is the difference between `Promise.all`, `allSettled`, `race` and `any`?

| Method | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | all fulfill (array of values, in input order) | the first one rejects |
| `Promise.allSettled` | all settle (array of `{status, value/reason}`) | never rejects |
| `Promise.race` | the first one settles, with its result | the first one settles as rejected |
| `Promise.any` | the first one fulfills | all reject (`AggregateError`) |

Use `all` when every result is required, `allSettled` when you want every outcome even if some fail (for example, sending several independent requests), `race` for timeouts, and `any` for "first successful source wins".

```js
const withTimeout = (promise, ms) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
```

## 10. Predict the output: Promises and the event loop

This is the classic puzzle. What does this print?

```js
console.log("1");

setTimeout(() => console.log("2"), 0);

Promise.resolve().then(() => console.log("3"));

console.log("4");
```

The answer is `1, 4, 3, 2`.

The reasoning to say out loud:

1. Synchronous code runs first: `1` and `4`.
2. Promise callbacks go to the **microtask queue**. `setTimeout` callbacks go to the **macrotask (task) queue**.
3. After the current script ends, the engine empties the whole microtask queue before it takes the next macrotask. So `3` prints before `2`, even though the timeout is `0` ms.

A harder variant mixes in `async/await`:

```js
async function a() {
  console.log("a start");
  await b();
  console.log("a end");
}
async function b() { console.log("b"); }

console.log("script start");
a();
console.log("script end");
```

The output is `script start, a start, b, script end, a end`. Everything up to the first `await` runs synchronously. The rest of the function (`a end`) is scheduled as a microtask once the awaited Promise resolves.

## 11. What happens if you `await` something that is not a Promise?

It still pauses, for one microtask turn, and returns the value. `await 5` gives `5`, but the code after it runs asynchronously. This is why "a tiny `await` changes execution order" is a valid explanation in debugging questions.

## 12. How do you create a Promise from a callback API?

Wrap the callback in `new Promise`, calling `resolve` on success and `reject` on failure. This is called promisifying.

```js
function readFileAsync(path) {
  return new Promise((resolve, reject) => {
    fs.readFile(path, "utf8", (err, data) => (err ? reject(err) : resolve(data)));
  });
}
```

Point out the common mistake of wrapping something that already returns a Promise in `new Promise`. That is called the "explicit construction anti-pattern" and it is unnecessary.

## 13. How do you implement a retry with delay?

This question tests recursion, async functions and error handling together.

```js
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(fn, attempts = 3, delay = 500) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === attempts) throw err;
      await sleep(delay * i); // simple backoff: 500, 1000, ...
    }
  }
}

// usage
const data = await retry(() => fetch("/api/data").then((r) => r.json()));
```

Mention that you would retry only on errors that are worth retrying (network errors, 503) and not on a 400 response.

## 14. How do you limit concurrency, for example 3 requests at a time?

Start with a small worker pool. Each worker pulls the next item from a shared queue until it is empty.

```js
async function mapLimit(items, limit, fn) {
  const results = [];
  let index = 0;

  async function worker() {
    while (index < items.length) {
      const i = index++;
      results[i] = await fn(items[i], i);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
```

This keeps at most `limit` calls in flight, and results come back in the original order.

## 15. How do you cancel an async operation?

A Promise itself cannot be cancelled. For `fetch`, use an `AbortController`:

```js
const controller = new AbortController();

fetch("/api/search?q=react", { signal: controller.signal })
  .then((r) => r.json())
  .then(console.log)
  .catch((err) => {
    if (err.name === "AbortError") return; // cancelled on purpose
    throw err;
  });

controller.abort(); // for example when the user types again or the component unmounts
```

In React, this is exactly how you avoid setting state from an outdated request inside `useEffect`: abort in the cleanup function.

## 16. What is the difference between `Promise.resolve(value)` and `new Promise`?

`Promise.resolve(value)` is a shortcut for a Promise that is already fulfilled with `value`. If `value` is itself a Promise, it returns that Promise. It is useful for starting a chain or normalizing a value that might or might not be a Promise.

## What newer APIs make this easier?

- **`Promise.withResolvers()`** (ES2024) returns `{ promise, resolve, reject }`, so you no longer need to capture `resolve` and `reject` from inside a `new Promise` callback. Useful for wrapping events or building deferred values.
- **`AbortSignal.timeout(ms)`** creates a signal that aborts after a delay, so a request timeout is one line: `fetch(url, { signal: AbortSignal.timeout(5000) })`.
- **`AbortSignal.any([a, b])`** combines signals, for example a user cancel and a timeout.

Check browser and Node support before relying on them, and keep the older patterns in mind because interviews and legacy code still use them.

## Common mistakes to avoid

1. Forgetting `return` inside `.then()`.
2. Not handling rejections.
3. Treating `fetch` as if it rejects on HTTP errors.
4. Using `await` in a loop when the calls are independent.
5. Using `async` inside `forEach` and expecting it to wait.
6. Mixing `.then()` chains and `await` in the same function so the flow is hard to follow.
7. Throwing strings instead of `Error` objects, which loses the stack trace.

## What interviewers actually look for

- **Ordering.** "Predict the output" questions test the microtask queue. Practise explaining the order step by step.
- **Error handling.** Where does the error go, and who catches it? Unhandled rejections are a common weak spot.
- **Parallel vs sequential.** Recognise accidental sequential `await` in a loop and know when to use `Promise.all` or limit concurrency.
- **Real-world patterns.** Retry, timeout and cancellation come up often. Try retry in the [playground](/playground).

## Quick revision checklist

- A Promise is pending, fulfilled or rejected, and settles once.
- `.then()` returns a new Promise; a thrown error skips to `.catch()`.
- `async` functions always return a Promise; `await` pauses only that function.
- Microtasks (Promises) run before macrotasks (`setTimeout`).
- `Promise.all` fails fast; `allSettled` never rejects; `race` is first to settle; `any` is first to fulfill.
- `fetch` does not reject on 404 or 500: check `response.ok`.
- Parallelize independent work; avoid `await` in a loop for it.
- Use `AbortController` to cancel `fetch`.

For more practice questions, see [JavaScript coding interview problems with solutions](/blog/javascript-coding-interview-problems-with-solutions).
