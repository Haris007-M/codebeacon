// Coding challenges for the Playground. Code runs in a Web Worker in the visitor's browser.
// `tests` is plain JavaScript that runs in the same scope as the user's code and can use:
//   test(name, fn)  assert(cond, msg)  assert.equal(a, b)  assert.deepEqual(a, b)
// Tests may be async. Add a challenge: copy one object, give it a unique id.

export type Challenge = {
  id: string;
  title: string;
  level: "Easy" | "Medium" | "Hard";
  prompt: string;
  starter: string;
  tests: string;
  hint: string;
  solution: string;
  post?: string;
};

export const CHALLENGES: Challenge[] = [
  {
    id: "once",
    title: "once(fn)",
    level: "Easy",
    prompt: "Write `once(fn)`. It returns a function that calls `fn` only the first time. Later calls return the first result without calling `fn` again.",
    starter: "function once(fn) {\n  // your code here\n}\n",
    tests: `
test("calls fn only once", () => {
  let n = 0;
  const f = once(() => ++n);
  f(); f(); f();
  assert.equal(n, 1);
});
test("returns the first result every time", () => {
  const f = once((x) => x * 2);
  assert.equal(f(5), 10);
  assert.equal(f(100), 10);
});
test("passes arguments through", () => {
  const f = once((a, b) => a + b);
  assert.equal(f(2, 3), 5);
});`,
    hint: "Keep two variables in the closure: whether it has run, and the result.",
    solution: "function once(fn) {\n  let called = false;\n  let result;\n  return function (...args) {\n    if (!called) {\n      called = true;\n      result = fn.apply(this, args);\n    }\n    return result;\n  };\n}\n",
    post: "javascript-interview-questions-and-answers",
  },
  {
    id: "flatten",
    title: "flatten(array)",
    level: "Easy",
    prompt: "Write `flatten(arr)` that flattens an array of any depth into a single array. Do not use `Array.prototype.flat`.",
    starter: "function flatten(arr) {\n  // your code here\n}\n",
    tests: `
test("flat array stays the same", () => {
  assert.deepEqual(flatten([1, 2, 3]), [1, 2, 3]);
});
test("one level", () => {
  assert.deepEqual(flatten([1, [2, 3]]), [1, 2, 3]);
});
test("deeply nested", () => {
  assert.deepEqual(flatten([1, [2, [3, [4, [5]]]]]), [1, 2, 3, 4, 5]);
});
test("empty arrays vanish", () => {
  assert.deepEqual(flatten([[], [1, []], []]), [1]);
});
test("does not mutate the input", () => {
  const input = [1, [2]];
  flatten(input);
  assert.deepEqual(input, [1, [2]]);
});`,
    hint: "Recursion: if an item is an array, flatten it and spread the result, otherwise keep the item. `reduce` works well.",
    solution: "function flatten(arr) {\n  return arr.reduce(\n    (out, item) => out.concat(Array.isArray(item) ? flatten(item) : item),\n    []\n  );\n}\n",
    post: "javascript-coding-interview-problems-with-solutions",
  },
  {
    id: "groupby",
    title: "groupBy(array, keyFn)",
    level: "Easy",
    prompt: "Write `groupBy(items, keyFn)`. It returns an object whose keys are `keyFn(item)` and whose values are arrays of the matching items, in the original order.",
    starter: "function groupBy(items, keyFn) {\n  // your code here\n}\n",
    tests: `
test("groups by a property", () => {
  const out = groupBy([{ t: "a", n: 1 }, { t: "b", n: 2 }, { t: "a", n: 3 }], (x) => x.t);
  assert.deepEqual(out, { a: [{ t: "a", n: 1 }, { t: "a", n: 3 }], b: [{ t: "b", n: 2 }] });
});
test("works with computed keys", () => {
  assert.deepEqual(groupBy([1, 2, 3, 4, 5], (n) => (n % 2 ? "odd" : "even")), { odd: [1, 3, 5], even: [2, 4] });
});
test("empty input gives an empty object", () => {
  assert.deepEqual(groupBy([], (x) => x), {});
});`,
    hint: "Use reduce into an object. If the key is not there yet, start it with an empty array.",
    solution: "function groupBy(items, keyFn) {\n  return items.reduce((groups, item) => {\n    const key = keyFn(item);\n    (groups[key] ||= []).push(item);\n    return groups;\n  }, {});\n}\n",
    post: "javascript-coding-interview-problems-with-solutions",
  },
  {
    id: "memoize",
    title: "memoize(fn)",
    level: "Medium",
    prompt: "Write `memoize(fn)`. It caches results by arguments so calling it again with the same arguments does not call `fn` again. Support more than one argument.",
    starter: "function memoize(fn) {\n  // your code here\n}\n",
    tests: `
test("caches by argument", () => {
  let calls = 0;
  const sq = memoize((x) => { calls++; return x * x; });
  assert.equal(sq(4), 16);
  assert.equal(sq(4), 16);
  assert.equal(calls, 1);
});
test("different arguments are cached separately", () => {
  let calls = 0;
  const add = memoize((a, b) => { calls++; return a + b; });
  assert.equal(add(1, 2), 3);
  assert.equal(add(2, 1), 3);
  assert.equal(add(1, 2), 3);
  assert.equal(calls, 2);
});
test("caches undefined results too", () => {
  let calls = 0;
  const f = memoize(() => { calls++; });
  f(); f();
  assert.equal(calls, 1);
});`,
    hint: "A Map in the closure, keyed by something that identifies the arguments (JSON.stringify(args) is fine here). Use `cache.has`, not a truthiness check, so falsy results are cached.",
    solution: "function memoize(fn) {\n  const cache = new Map();\n  return function (...args) {\n    const key = JSON.stringify(args);\n    if (cache.has(key)) return cache.get(key);\n    const result = fn.apply(this, args);\n    cache.set(key, result);\n    return result;\n  };\n}\n",
    post: "javascript-interview-questions-and-answers",
  },
  {
    id: "compose",
    title: "compose and pipe",
    level: "Medium",
    prompt: "Write `pipe(...fns)` that runs functions left to right, passing each result to the next. Write `compose(...fns)` that does the same right to left. Both return a new function.",
    starter: "function pipe(...fns) {\n  // your code here\n}\n\nfunction compose(...fns) {\n  // your code here\n}\n",
    tests: `
const add1 = (x) => x + 1;
const dbl = (x) => x * 2;
test("pipe runs left to right", () => {
  assert.equal(pipe(add1, dbl)(3), 8);
});
test("compose runs right to left", () => {
  assert.equal(compose(add1, dbl)(3), 7);
});
test("no functions returns the input", () => {
  assert.equal(pipe()(42), 42);
  assert.equal(compose()(42), 42);
});
test("first function may take several arguments", () => {
  assert.equal(pipe((a, b) => a + b, dbl)(2, 3), 10);
});`,
    hint: "`reduce` over the functions, starting from the first call's result. For compose, reverse the list first.",
    solution: "function pipe(...fns) {\n  return (...args) => {\n    if (fns.length === 0) return args[0];\n    const [first, ...rest] = fns;\n    return rest.reduce((acc, fn) => fn(acc), first(...args));\n  };\n}\n\nfunction compose(...fns) {\n  return pipe(...fns.slice().reverse());\n}\n",
    post: "javascript-coding-interview-problems-with-solutions",
  },
  {
    id: "debounce",
    title: "debounce(fn, wait)",
    level: "Medium",
    prompt: "Write `debounce(fn, wait)`. It returns a function that waits until `wait` ms have passed since the last call before calling `fn` with the latest arguments.",
    starter: "function debounce(fn, wait) {\n  // your code here\n}\n",
    tests: `
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
test("calls once after the quiet period", async () => {
  let calls = 0;
  const d = debounce(() => calls++, 50);
  d(); d(); d();
  assert.equal(calls, 0);
  await sleep(120);
  assert.equal(calls, 1);
});
test("uses the latest arguments", async () => {
  let seen;
  const d = debounce((x) => { seen = x; }, 30);
  d(1); d(2); d(3);
  await sleep(100);
  assert.equal(seen, 3);
});
test("each new call restarts the timer", async () => {
  let calls = 0;
  const d = debounce(() => calls++, 60);
  d();
  await sleep(40);
  d();
  await sleep(40);
  assert.equal(calls, 0);
  await sleep(60);
  assert.equal(calls, 1);
});`,
    hint: "Keep the timer id in the closure. On every call, clear the old timer and start a new one.",
    solution: "function debounce(fn, wait) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), wait);\n  };\n}\n",
    post: "javascript-interview-questions-and-answers",
  },
  {
    id: "promiseall",
    title: "promiseAll(promises)",
    level: "Hard",
    prompt: "Implement `promiseAll(items)` that behaves like `Promise.all`: resolve with an array of results in the original order, or reject as soon as any item rejects. Items may be plain values.",
    starter: "function promiseAll(items) {\n  // your code here\n}\n",
    tests: `
const sleep = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
test("resolves values in order", async () => {
  const out = await promiseAll([sleep(40, "a"), sleep(10, "b"), "c"]);
  assert.deepEqual(out, ["a", "b", "c"]);
});
test("empty array resolves to []", async () => {
  assert.deepEqual(await promiseAll([]), []);
});
test("rejects when one rejects", async () => {
  let message = "";
  try {
    await promiseAll([sleep(10, 1), Promise.reject(new Error("boom"))]);
  } catch (e) { message = e.message; }
  assert.equal(message, "boom");
});`,
    hint: "Return a new Promise. Count how many have resolved and store each result at its own index. Wrap each item in Promise.resolve so plain values work.",
    solution: "function promiseAll(items) {\n  return new Promise((resolve, reject) => {\n    const results = [];\n    let remaining = items.length;\n    if (remaining === 0) return resolve(results);\n    items.forEach((item, i) => {\n      Promise.resolve(item).then((value) => {\n        results[i] = value;\n        if (--remaining === 0) resolve(results);\n      }, reject);\n    });\n  });\n}\n",
    post: "javascript-promises-async-await-interview-questions",
  },
  {
    id: "retry",
    title: "retry(fn, times)",
    level: "Hard",
    prompt: "Write `async retry(fn, times)`. Call the async function `fn`. If it rejects, try again, up to `times` attempts in total. Resolve with the first success. If every attempt fails, reject with the last error.",
    starter: "async function retry(fn, times) {\n  // your code here\n}\n",
    tests: `
test("returns the first success", async () => {
  let n = 0;
  const out = await retry(async () => { n++; return "ok"; }, 3);
  assert.equal(out, "ok");
  assert.equal(n, 1);
});
test("retries after failures", async () => {
  let n = 0;
  const out = await retry(async () => { if (++n < 3) throw new Error("fail " + n); return "done"; }, 5);
  assert.equal(out, "done");
  assert.equal(n, 3);
});
test("rejects with the last error after all attempts", async () => {
  let n = 0, msg = "";
  try { await retry(async () => { throw new Error("fail " + ++n); }, 3); } catch (e) { msg = e.message; }
  assert.equal(n, 3);
  assert.equal(msg, "fail 3");
});`,
    hint: "A loop with try/catch. Remember the last error and throw it after the loop ends.",
    solution: "async function retry(fn, times) {\n  let lastError;\n  for (let attempt = 1; attempt <= times; attempt++) {\n    try {\n      return await fn();\n    } catch (err) {\n      lastError = err;\n    }\n  }\n  throw lastError;\n}\n",
    post: "javascript-promises-async-await-interview-questions",
  },
  {
    id: "scratch",
    title: "Scratchpad (no tests)",
    level: "Easy",
    prompt: "Free space to try any JavaScript. `console.log` output appears below. Nothing is saved or sent anywhere; the code runs only in your browser.",
    starter: "// Try anything. For example, the classic loop question:\nfor (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log('var', i), 0);\n}\nfor (let j = 0; j < 3; j++) {\n  setTimeout(() => console.log('let', j), 0);\n}\n",
    tests: "",
    hint: "Change var to let and run it again to see the difference.",
    solution: "// Nothing to solve here. Experiment freely.\n",
    post: "javascript-interview-questions-and-answers",
  },
];
