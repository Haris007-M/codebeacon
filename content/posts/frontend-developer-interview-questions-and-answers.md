---
title: "Frontend Developer Interview Questions and Answers (2026)"
description: "32 frontend developer interview questions with short answers and code: JavaScript, React, CSS, Redux Toolkit, REST vs GraphQL, axios vs fetch, CORS, the event loop and AI tools."
date: "2026-12-08"
category: "Frontend"
readTime: "15 min read"
keywords:
  - "frontend developer interview questions and answers"
  - "frontend interview questions 2026"
  - "javascript interview questions"
  - "react interview questions"
  - "css interview questions"
  - "redux toolkit vs context"
  - "rest vs graphql"
  - "axios vs fetch"
  - "what is cors"
  - "event loop in javascript"
  - "var let const difference"
  - "what happens when you type a url in the browser"
  - "frontend developer interview preparation"
links:
  - "MDN: JavaScript guide|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide"
  - "React docs|https://react.dev/learn"
  - "Redux Toolkit docs|https://redux-toolkit.js.org/introduction/getting-started"
  - "MDN: CORS|https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS"
  - "Model Context Protocol|https://modelcontextprotocol.io/"
---

These are the **frontend developer interview questions and answers** that come up again and again in real interviews for React and JavaScript roles. The list covers JavaScript, CSS, the browser, React, state management, APIs and AI tools, in the order interviewers usually ask them. Each answer is short enough to say out loud, with a code example where it helps.

**How to use this list:** read the answer, then say it in your own words without looking. Interviewers care more about clear thinking than word-for-word answers. If a topic feels weak, follow the link to the deeper article, and use the [frontend interview roadmap](/blog/frontend-developer-interview-roadmap) to plan what to study first.

## 1. What is MCP, and what problem does it solve?

MCP (Model Context Protocol) is an open standard from Anthropic. It lets AI apps like Claude connect to tools and data, such as databases, GitHub, Figma or files, in one consistent way. Without it, every tool needs its own custom integration. Think of it as a USB-C port for AI.

- **MCP client:** the AI app (Claude Code, Claude Desktop, Cursor).
- **MCP server:** a small program that exposes one service's tools, resources and prompts to the client.

> **Say it like this:** "MCP is an open protocol that lets AI apps connect to external tools and data in a standard way. The client is the AI app and the server wraps a service like GitHub."

## 2. How do you use AI tools like Claude for coding safely?

Treat AI as a fast assistant, and remember that you are responsible for the final code. These habits keep you safe:

- Give context: the code, the error and the expected result.
- Ask for one small task at a time.
- Read every change, run it and test it before accepting.
- Check unfamiliar APIs in the official docs, because AI can hallucinate functions or packages that don't exist.
- Never paste secrets or private data into prompts.

> **Say it like this:** "AI is a fast assistant, but I'm responsible for the final code."

## 3. What is the difference between var, let and const?

All three declare variables, but they differ in scope and in whether you can reassign them.

- **var:** function-scoped, can be redeclared and reassigned, hoisted as `undefined`.
- **let:** block-scoped, can be reassigned, but not redeclared in the same scope.
- **const:** block-scoped, cannot be reassigned. An object or array declared with `const` can still be mutated.

`let` and `const` are hoisted but stay in the **Temporal Dead Zone** until their line runs, so using them early throws a `ReferenceError`.

```js
console.log(a); // ReferenceError
let a = 5;
```

## 4. What is the difference between == and ===?

The double equals operator (`==`) converts types before comparing, while triple equals (`===`) compares value and type with no conversion.

```js
'5' == 5    // true
'5' === 5   // false
0 == false  // true (surprising)
0 === false // false
```

> **Say it like this:** "I always use === to avoid surprising bugs."

## 5. What are destructuring, spread and rest?

All three look small but do different jobs. **Destructuring** unpacks values into variables. **Spread** (`...`) spreads items out, which is used to copy or merge. **Rest** (`...`) gathers the leftover items into one array.

```js
const { name, age } = user;
const [first, second] = arr;

const more = [...arr, 4];
const user2 = { ...user, age: 26 };

function sum(...nums) { /* nums is an array */ }
```

**Trick:** if `...` is where you create or pass things, it is spread. If it is where you receive things, it is rest.

## 6. What are Promises, and how do async/await work?

A Promise is an object for a result that arrives later. It is pending, then fulfilled or rejected. Use `.then()` for success and `.catch()` for errors.

- An `async` function always returns a Promise.
- `await` pauses only that function until the Promise settles. The page does not freeze.
- Use `try/catch` with `await`.

```js
async function getUsers() {
  try {
    const res = await fetch('/api/users');
    const data = await res.json();
  } catch (err) {
    console.log(err);
  }
}
```

Event loop order: synchronous code first, then Promise `.then` callbacks (microtasks), then `setTimeout` (macrotasks). For more Promise and async questions, read our [JavaScript interview questions and answers](/blog/javascript-interview-questions-and-answers).

## 7. What is the difference between shallow and deep copy?

Objects and arrays are copied by reference, so `const b = a` does not make a real copy. A **shallow copy** copies only the top level, so nested objects are still shared (`{...obj}`, `[...arr]`). A **deep copy** copies everything, and the modern way is `structuredClone(obj)`.

```js
const copy = { ...original };
copy.address.city = 'Lahore'; // original changes too!

const deep = structuredClone(original); // safe
```

In React, mutating nested state by accident can stop the UI from updating correctly.

## 8. What is the difference between forEach, map, filter and reduce?

Each array method has a different job:

- **forEach:** just loops and returns `undefined`. Use it for side effects like logging.
- **map:** transforms every item and returns a new array of the same length. Used to render lists in React.
- **filter:** keeps items that pass a test and returns a new array.
- **reduce:** combines the array into a single value, like a sum.

```js
[1,2,3,4].map(n => n * 2)            // [2,4,6,8]
[1,2,3,4].filter(n => n % 2 === 0)   // [2,4]
[1,2,3,4].reduce((s, n) => s + n, 0) // 10
```

**Memory trick:** forEach = do, map = change, filter = pick, reduce = combine.

## 9. What is an execution context in JavaScript?

An execution context is the environment where JavaScript code runs. It holds the variables, functions, scope chain and the value of `this` for that code.

- **Global execution context:** created first, when the script starts.
- **Function execution context:** a new one is created every time a function is called.

Each context is created in two phases. In the **creation phase**, memory is set aside for variables and functions (this is hoisting), and `this` and the scope chain are set up. In the **execution phase**, the code runs line by line and values are assigned. Contexts are stacked in the call stack: the last one pushed is the first to finish and be removed.

> **Say it like this:** "An execution context is the environment where code runs. JavaScript creates a global one first and a new one for each function call, managed by the call stack."

## 10. What are Promise.all and the other Promise methods?

These methods help you run several Promises together:

- **Promise.all([p1, p2]):** waits for all to succeed and returns an array of results. If any one fails, the whole thing fails.
- **Promise.allSettled([...]):** waits for all and reports each one as fulfilled or rejected. Nothing fails the whole group.
- **Promise.race([...]):** returns the first one to finish, whether it succeeds or fails.
- **Promise.any([...]):** returns the first one to succeed. It fails only if all fail.
- **Promise.resolve(x) / Promise.reject(e):** create an already finished Promise.

```js
const [users, posts] = await Promise.all([
  fetch('/api/users').then(r => r.json()),
  fetch('/api/posts').then(r => r.json()),
]);
```

Use `all` for independent requests, so they run in parallel instead of one after another.

## 11. What is the event loop in JavaScript?

JavaScript runs one thing at a time on a single thread. The event loop is what lets it handle slow tasks (timers, network requests, clicks) without freezing.

- **Call stack:** where code runs.
- **Web APIs:** the browser handles timers and requests in the background.
- **Microtask queue:** Promise `.then` and `await` callbacks.
- **Macrotask queue:** `setTimeout` and events.

When the call stack is empty, the event loop moves waiting callbacks onto it. Microtasks always run before the next macrotask.

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
// 1, 4, 3, 2
```

Want more detail? See [JavaScript closures and the event loop](/blog/javascript-closures-and-event-loop).

## 12. What does Object.keys do, and what are the other Object methods?

The `Object.keys` method returns an array of an object's own property names. The related methods give you values, pairs and more.

```js
const user = { name: 'Haris', age: 25 };

Object.keys(user)    // ['name', 'age']
Object.values(user)  // ['Haris', 25]
Object.entries(user) // [['name','Haris'], ['age',25]]
```

- **Object.keys:** often used to loop, for example `Object.keys(obj).forEach(...)`.
- **Object.values:** array of the values.
- **Object.entries:** array of `[key, value]` pairs. Good with `map` and destructuring.
- **Object.fromEntries:** the reverse, turns pairs back into an object.
- **Object.assign(target, src):** copies properties (a shallow copy, like spread).
- **Object.freeze(obj):** stops changes to the top level. `Object.hasOwn(obj, 'key')` checks if a key exists.

## 13. Flexbox vs Grid: what is the difference?

Flexbox is **one-dimensional**: it lays items out along a single axis, a row or a column. Grid is **two-dimensional**: you control rows and columns at the same time.

- Use Flexbox for navbars, button groups and centering.
- Use Grid for page layouts and card grids.
- They work well together.

```css
.row { display: flex; justify-content: center; align-items: center; }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
```

For more layout questions, read [CSS Flexbox vs Grid interview questions](/blog/css-flexbox-vs-grid-interview-questions).

## 14. How do the CSS position types work?

The `position` property controls how an element is placed on the page.

- **static:** the default. Normal flow, and `top`, `left` and `z-index` do nothing.
- **relative:** stays in the flow and keeps its space. Offsets only shift it visually. It is also the reference point for absolute children.
- **absolute:** removed from the flow, positioned against the nearest ancestor that is not static.
- **fixed:** positioned against the browser window, stays put when scrolling.
- **sticky:** scrolls like relative, then sticks like fixed at a set offset such as `top: 0`.

```css
.card  { position: relative; }
.badge { position: absolute; top: 10px; right: 10px; }
```

## 15. How does CSS specificity work?

When two rules style the same element, the more specific one wins. From strongest to weakest:

1. Inline style
2. ID selector (`#id`)
3. Class, attribute or pseudo-class (`.class`, `:hover`)
4. Element selector (`div`)

If specificity is equal, the later rule wins. `!important` beats everything, so use it rarely. More on this in our [CSS interview questions on specificity and the box model](/blog/css-interview-questions-specificity-box-model).

## 16. What is the box model, and what does border-box do?

Every element is a box. From the inside out it has content, padding, border and margin.

- **content-box (default):** width covers only the content, so padding and border make the element wider than expected.
- **border-box:** width includes content, padding and border, so a 200px element stays 200px.

```css
* { box-sizing: border-box; }
```

## 17. What is the difference between px, em, rem, %, vh and vw?

These are the CSS units interviewers ask about most:

- **px:** fixed size.
- **em:** relative to the parent's font size. It compounds when nested.
- **rem:** relative to the root `<html>` font size. Predictable everywhere.
- **%:** relative to the parent's size.
- **vh / vw:** 1% of the window height / width. `100vh` fills the screen.

## 18. What are CSS variables?

CSS variables (custom properties) store a value once so you can reuse it anywhere. You define them with `--` and read them with `var()`.

```css
:root {
  --brand: #2447d6;
  --gap: 16px;
}
.btn { background: var(--brand); padding: var(--gap); }
.alt { color: var(--missing, black); } /* fallback */
```

On `:root` they are global. On one element they are local and inherited by its children. Unlike Sass variables, they live in the browser, so media queries and JavaScript can change them at runtime. This is how dark mode and theming work.

```css
@media (prefers-color-scheme: dark) { :root { --bg: #000; } }
```

## 19. What is the Tailwind config (theme) file for?

It is where you customize Tailwind for your project: your own colors, fonts, spacing and breakpoints, so classes like `bg-brand` exist.

```js
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: { brand: '#2447d6' },
      fontFamily: { sans: ['Inter', 'sans-serif'] },
    },
  },
  plugins: [],
};
```

- **content:** the files Tailwind scans for class names, so unused CSS is removed.
- **theme:** replaces the defaults. `theme.extend` adds to the defaults without removing them.
- **plugins:** extra utilities or components.

Tailwind v4 moved this into CSS with an `@theme` block (for example `--color-brand: #2447d6;`), so a JS config file is optional there. Check which version your project uses, and see more in our [Tailwind CSS interview questions](/blog/tailwind-css-interview-questions).

## 20. What is the difference between async and defer on a script tag?

Both download the JavaScript file in the background without blocking the HTML. The difference is when the script runs.

- **async:** runs as soon as it is downloaded, with no guaranteed order. Good for analytics.
- **defer:** runs after the HTML is fully parsed, in order. Good for main scripts.

```html
<script defer src="app.js"></script>
```

## 21. What is CORS?

An origin is protocol + domain + port. By default, the browser blocks a page from reading responses from a different origin unless that server allows it. This rule is called CORS (Cross-Origin Resource Sharing).

- It is the browser that blocks it, not your code.
- The fix is on the server: send `Access-Control-Allow-Origin` with your origin. In development, a proxy also works.
- For some requests the browser first sends a preflight `OPTIONS` request.

Read the full explanation in [XSS, CSRF and CORS explained](/blog/xss-csrf-cors-explained).

## 22. What is the difference between localStorage, sessionStorage and cookies?

All three store data in the browser, but they differ in lifetime, size and whether they go to the server.

- **localStorage:** stays until cleared, about 5 MB, never sent to the server. Good for a theme choice.
- **sessionStorage:** cleared when the tab closes, separate per tab.
- **Cookies:** about 4 KB, can expire, and are sent to the server with every request. Used for login sessions, ideally with `HttpOnly` and `Secure`.

## 23. What happens when you type a URL and press Enter?

This classic question tests how well you understand the browser. The steps are:

1. The browser checks its cache.
2. DNS lookup turns the domain into an IP address.
3. It opens a TCP connection (plus TLS for HTTPS).
4. It sends an HTTP request and gets a response, usually HTML.
5. It builds the DOM from the HTML and the CSSOM from the CSS, and fetches extra files.
6. It does layout, paints the page and runs the JavaScript.

For the rendering steps in detail, see [how browsers render a page](/blog/how-browsers-render-a-page-reflow-repaint).

## 24. What is the difference between controlled and uncontrolled components?

It is about who holds an input's value. In a **controlled** component, React state is the source of truth, using `value` and `onChange`. This is best for validation and live feedback. In an **uncontrolled** component, the DOM keeps the value and you read it with a ref. It is simpler, and normal for file inputs.

```jsx
const [name, setName] = useState('');
<input value={name} onChange={e => setName(e.target.value)} />

const ref = useRef();
<input ref={ref} />  // ref.current.value
```

## 25. What is a custom hook, and can you give an example?

A custom hook is your own function whose name starts with `use` and that calls other hooks. It lets you reuse logic across components. Each component that uses it gets its own separate state.

```jsx
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    fetch(url)
      .then(r => r.json()).then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [url]);
  return { data, loading, error };
}
```

Other examples: `useLocalStorage`, `useDebounce` and `useToggle`. See more in our [React hooks interview questions](/blog/react-hooks-interview-questions).

## 26. Why do components re-render, and how do you prevent unnecessary re-renders?

A component re-renders when its state changes, its props change, its parent re-renders, or a context it uses changes. To prevent unnecessary re-renders:

- **React.memo:** skip re-rendering if props are the same.
- **useCallback:** keep a function's reference stable.
- **useMemo:** cache an expensive calculation.
- Keep state close to where it is used.
- Use stable, unique keys in lists.

> **Say it like this:** "I measure first with the React DevTools Profiler, then optimize only what is slow."

Learn more in [React performance optimization](/blog/react-performance-optimization).

## 27. How do you call APIs in the frontend?

Send an HTTP request with `fetch` (built in) or `axios` (a library), or use React Query for caching. In React, call it inside `useEffect` and keep data, loading and error in state.

```jsx
useEffect(() => {
  async function load() {
    try {
      const res = await fetch('/api/users');
      if (!res.ok) throw new Error('Failed');
      setUsers(await res.json());
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  load();
}, []);
```

- `fetch` does not throw on 404 or 500, so check `res.ok`.
- `axios` parses JSON for you and throws on 4xx/5xx.
- Never put secret API keys in frontend code.
- Debounce search inputs.

## 28. Why use Redux Toolkit instead of useContext? Is it better?

They solve different problems. Context only passes a value down the tree without prop drilling. It is not a full state manager.

- When a context value changes, every component using it re-renders, even if it only needs a small part.
- It has no built-in devtools, middleware or async handling. You write the structure yourself.

Redux Toolkit (RTK) is a full state management tool. It gives you one store with clear structure (`createSlice`) and predictable updates. Components subscribe to only the slice they select with `useSelector`, so there are fewer re-renders. You also get Redux DevTools to see every action and state change, async logic with `createAsyncThunk`, and RTK Query for API caching.

**Is it better?** Not always. For small apps or simple global values (theme, logged-in user), `useState` or Context is enough, and RTK adds extra setup. RTK pays off in larger apps with lots of shared, frequently changing state and many developers.

> **Say it like this:** "Context shares values, Redux Toolkit manages complex state. I choose based on app size and how much shared state changes."

More on choosing a tool: [React state management](/blog/react-state-management-usereducer-context-libraries).

## 29. What are actions and reducers in Redux Toolkit used for?

An **action** is a plain object that describes what happened, like `{ type: 'cart/addItem', payload: item }`. You send it with `dispatch`. A **reducer** is a function `(state, action) => newState` that decides how the state changes for each action.

The flow: the component dispatches an action, the reducer produces new state, the store updates, and subscribed components re-render. `createSlice` generates the actions and reducer together, and its Immer library lets you write simple "mutating" code that is safely turned into new state.

```js
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addItem(state, action) { state.items.push(action.payload); },
    clear(state) { state.items = []; },
  },
});
export const { addItem, clear } = cartSlice.actions;
export default cartSlice.reducer;

// in a component
const items = useSelector(s => s.cart.items);
const dispatch = useDispatch();
dispatch(addItem(product));
```

## 30. What is the difference between REST and GraphQL? Which is better?

**REST** has many endpoints (`/users`, `/users/1/posts`), each returning a fixed shape. It uses HTTP methods GET, POST, PUT and DELETE. It is simple, widely used and easy to cache.

**GraphQL** usually has one endpoint. The client writes a query asking for exactly the fields it wants, and can get several resources in one request. It has a typed schema.

```graphql
query {
  user(id: 1) { name posts { title } }
}
```

REST problems are over-fetching (extra fields you don't need) and under-fetching (needing several requests). GraphQL problems are more setup and complexity, harder HTTP caching, and queries that can become expensive on the server.

**Which is better?** Neither always. REST suits simple CRUD apps and public APIs. GraphQL suits complex apps with many related data types or different clients (web and mobile) needing different data. Read more in [HTTP and REST API interview questions for frontend developers](/blog/http-rest-api-interview-questions-for-frontend).

## 31. Why is axios often preferred over fetch? Is it really better?

It is more convenient, not strictly better. `fetch` is built into the browser and is enough for many projects. Axios adds these conveniences:

- It parses JSON automatically (`res.data`), and sends objects as JSON without `JSON.stringify`.
- It throws an error for 4xx and 5xx responses. `fetch` only throws on network failure, so you must check `res.ok`.
- Built-in interceptors, request timeouts and easy request cancellation.
- Simple shared config with `axios.create({ baseURL })`.

The downside of axios is that it is an extra package that adds to your bundle size. With `fetch` you need a small wrapper to get the same features.

## 32. What are interceptors?

Interceptors are functions that run automatically on every request before it is sent, or on every response before your code sees it. You set them once instead of repeating code in every API call.

```js
const api = axios.create({ baseURL: '/api' });

// before every request: add the token
api.interceptors.request.use(config => {
  config.headers.Authorization = 'Bearer ' + token;
  return config;
});

// after every response: handle errors in one place
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) { /* logout or refresh token */ }
    return Promise.reject(err);
  }
);
```

Common uses: attaching auth tokens, refreshing expired tokens, showing a global loading spinner and logging errors. `fetch` has no built-in interceptors, so you wrap it in your own function.

## Quick revision checklist

- Know the JavaScript basics cold: `var`/`let`/`const`, `==` vs `===`, Promises and the event loop.
- Explain Flexbox vs Grid, specificity and the box model in one sentence each.
- Be ready to explain CORS, the browser storage options and what happens when you type a URL.
- In React, know controlled inputs, custom hooks and how to avoid extra re-renders.
- Choose tools by project size: Context for simple values, Redux Toolkit for complex shared state.
- Practise saying each answer out loud, and finish with the [behavioral interview questions](/blog/behavioral-interview-questions-for-frontend-developers).
