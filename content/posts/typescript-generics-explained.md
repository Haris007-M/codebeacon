---
title: "TypeScript generics explained with interview-ready examples"
description: "What generics are, why they exist, and how to write and constrain them without confusing yourself."
date: "2026-10-05"
category: "TypeScript"
readTime: "8 min read"
links:
  - "TypeScript handbook: Generics|https://www.typescriptlang.org/docs/handbook/2/generics.html"
  - "Utility types|https://www.typescriptlang.org/docs/handbook/utility-types.html"
  - "Narrowing|https://www.typescriptlang.org/docs/handbook/2/narrowing.html"
---

Generics let you write code that works with many types while keeping type safety. Interviewers ask about them to see if you can go beyond `any`.

## What is a generic, in one sentence?

A generic is a type parameter: a placeholder, written in angle brackets like `<T>`, that is filled in when the function, type or class is used. Think of it as a function argument for types. `T` is just a name; `Item`, `TData` or `K` work equally well, and descriptive names help once you have more than one parameter.

## What problem do generics solve?

Without generics, a helper either loses type information or is copied for every type:

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);      // number | undefined
const s = first(["a", "b"]);     // string | undefined
```

The non-generic alternative shows the cost. Typing the parameter as `any[]` compiles, but the result is `any`, so a typo such as `n.toFixd()` is never caught:

```ts
function firstAny(items: any[]) {
  return items[0];
}
const x = firstAny([1, 2, 3]); // any: no checking from here on
```

With the generic version, TypeScript works out `T` from the argument. This is called **inference**, and most of the time you do not need to write `first<number>(...)` yourself. Add explicit type arguments only when inference cannot see the type, for example when nothing in the arguments mentions `T`.

## How do you constrain a generic?

Use `extends` to require a shape:

```ts
function getId<T extends { id: number }>(item: T) {
  return item.id;
}
```

Without the constraint, `item.id` is an error because `T` could be anything. With it, callers can pass any object that has a numeric `id`, and the function still returns the exact type they passed in when you return `item`. This is the key difference from typing the parameter as `{ id: number }`, which would widen the return type and forget the extra properties:

```ts
function touch<T extends { id: number }>(item: T): T {
  console.log(item.id);
  return item;
}

const u = touch({ id: 1, name: "Sara" });
u.name; // still known: string
```

## What is the difference between unknown and any?

`any` turns off type checking. `unknown` accepts any value but forces you to narrow it before use, so it is the safe choice for data you do not control, such as API responses.

Narrowing uses checks like `typeof`, `in` or a custom type guard. Those techniques are covered in [TypeScript utility types and type guards](/blog/typescript-utility-types-and-type-guards).

## Name three built-in utility types.

`Partial<T>` makes all properties optional, `Pick<T, K>` selects some of them, and `Omit<T, K>` removes some of them.

These are themselves generics. `Partial<T>` is built from a mapped type, which loops over the keys of `T`:

```ts
type MyPartial<T> = { [K in keyof T]?: T[K] };
type MyReadonly<T> = { readonly [K in keyof T]: T[K] };
```

Being able to write one of these from memory is a common follow-up question.

## Can interfaces, classes and type aliases be generic?

Yes. Anything that describes a type can take parameters, and you can give parameters defaults:

```ts
interface Box<T = string> {
  value: T;
}

class Stack<T> {
  private items: T[] = [];
  push(item: T) { this.items.push(item); }
  pop(): T | undefined { return this.items.pop(); }
}

const a: Box = { value: "hi" };          // T defaults to string
const stack = new Stack<number>();
stack.push(1);
stack.push("2");                         // error: string is not assignable to number
```

A default works like a default argument: it is used when the caller gives no type argument and none can be inferred. Parameters with defaults must come after those without.

## Example: a typed API response

```ts
type ApiResponse<T> = { data: T; error: string | null };

async function get<T>(url: string): Promise<ApiResponse<T>> {
  const res = await fetch(url);
  return { data: (await res.json()) as T, error: res.ok ? null : res.statusText };
}

type User = { id: number; name: string };
const result = await get<User[]>("/api/users"); // result.data is User[]
```

Be honest about one limit here: `as T` is a promise you make to the compiler, not a check. The server can still send something different at runtime. Generics describe types at compile time and are erased from the emitted JavaScript, so they cannot validate data. For untrusted input, validate it (with a schema library or a type guard) before trusting the type.

## Example: keyof with generics

```ts
function pick<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Sara" };
pick(user, "name"); // string
pick(user, "email"); // error: not a key of user
```

Here one parameter depends on another: `K` is limited to the keys of `T`, and the return type `T[K]` is the type of that specific property. That is how a single function can return `number` for `"id"` and `string` for `"name"`.

## Example: utility types together

```ts
type User = { id: number; name: string; email: string };
type UserPreview = Pick<User, "id" | "name">;
type UserUpdate = Partial<Omit<User, "id">>;
```

## Example: a generic React hook

Generics show up constantly in frontend code. This hook works for any value type and keeps it:

```tsx
import { useState } from "react";

function useToggleList<T>(initial: T[] = []) {
  const [selected, setSelected] = useState<T[]>(initial);

  function toggle(item: T) {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  return { selected, toggle };
}

const tags = useToggleList<string>();
tags.toggle("react");   // ok
tags.toggle(42);        // error: number is not assignable to string
```

The `useState<T[]>` call matters: without the explicit type, `useState([])` would infer `never[]` in some cases and cause confusing errors. For more on typing React code and other common questions, see [TypeScript interview questions and answers](/blog/typescript-interview-questions-and-answers).

## Predict the output

```ts
function identity<T>(value: T): T {
  return value;
}

const a = identity("hello");
const b = identity<string | number>("hello");
```

What are the types of `a` and `b`? `a` is the literal type `"hello"`, because with a `const`-like single value TypeScript infers the narrowest type for `T`. `b` is `string | number`, because the explicit type argument overrides inference. (Declaring a variable with `let` would widen to `string`.) The point to make in an interview is that inference and explicit arguments can give different, both valid, results.

## Common mistakes

- Using a generic that appears only once in the signature. If `T` is used in just one place, it adds no relationship between types, and a plain type is simpler: `function log<T>(x: T)` is no better than `function log(x: unknown)`.
- Reaching for `any` inside a generic function to silence an error. Add a constraint (`extends`) or narrow the value instead.
- Forgetting the constraint and then accessing a property, which fails because `T` could be anything.
- Treating `as T` as validation. It silences the compiler; it checks nothing at runtime.
- Believing generics exist at runtime. They are erased, so you cannot write `new T()` or `typeof T`.
- Over-engineering: stacking conditional and mapped types until the code is unreadable. Prefer the simplest signature that gives callers correct types.
- In `.tsx` files, writing an arrow function `<T>(x: T) => x`, which the parser reads as a JSX tag. Use `<T,>(x: T) => x` or a `function` declaration.

## How would you answer in an interview

Give the definition ("a type parameter, like a function argument for types"), then show the before and after: an `any` version that loses the type and a generic version that keeps it. Next, mention constraints with `extends` and `keyof`, since they show you know generics are about relationships between types. Finish by saying where you use them: typed API helpers, reusable hooks, components with generic props and utility types. If asked to write one live, start with the signature, say what must be related to what, and add constraints only when the compiler requires them.

**Interview tip:** when asked "why generics?", answer with a before and after. Show the `any` version, then the generic one that keeps types.

## Quick revision checklist

- A generic is a type parameter such as `<T>`, filled in by inference or by an explicit argument.
- Generics keep the relationship between input and output types; `any` throws it away.
- `T extends Shape` limits what callers may pass; `K extends keyof T` limits a key to real keys.
- Type parameters can have defaults, and classes, interfaces and type aliases can all be generic.
- `Partial`, `Pick`, `Omit` and similar utilities are generic types built from mapped types.
- Generics are erased at runtime and cannot validate data; `as T` is not a check.
- Use `unknown` plus narrowing for untrusted data, not `any`.
- If a type parameter appears only once in a signature, you probably do not need it.
