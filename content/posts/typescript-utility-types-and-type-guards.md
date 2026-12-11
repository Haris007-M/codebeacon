---
title: "TypeScript utility types, type guards and narrowing: interview questions and answers"
description: "Partial, Pick, Omit, Record, ReturnType, unknown vs any, discriminated unions and custom type guards, with examples you can paste into the playground."
date: "2026-12-11"
category: "TypeScript"
readTime: "11 min read"
links:
  - "TypeScript handbook: Utility types|https://www.typescriptlang.org/docs/handbook/utility-types.html"
  - "TypeScript handbook: Narrowing|https://www.typescriptlang.org/docs/handbook/2/narrowing.html"
  - "TypeScript handbook: Everyday types|https://www.typescriptlang.org/docs/handbook/2/everyday-types.html"
  - "TypeScript handbook: Mapped types|https://www.typescriptlang.org/docs/handbook/2/mapped-types.html"
---

Once you know basic types and generics, TypeScript interviews move to the features that make real codebases safer: utility types, narrowing and type guards. These questions show whether you use the type system as a tool or just add annotations until the red lines go away. If generics are still new to you, read [TypeScript generics explained](/blog/typescript-generics-explained) first.

## 1. What are utility types?

Utility types are generic types built into TypeScript that transform one type into another, so you do not repeat yourself. They are written once in the standard library and are available everywhere. Common ones are `Partial`, `Required`, `Readonly`, `Pick`, `Omit`, `Record`, `ReturnType`, `Parameters`, `Awaited` and `NonNullable`.

We will use this type in the examples:

```ts
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "member";
}
```

## 2. What do `Partial` and `Required` do?

`Partial<T>` makes every property optional. `Required<T>` makes every property required. `Partial` is typical for update functions where the caller sends only the fields that changed.

```ts
function updateUser(id: number, changes: Partial<User>) {
  // changes can have any subset of the User fields
}

updateUser(1, { name: "Sam" }); // ok
updateUser(1, { age: 30 });     // error: 'age' does not exist in type
```

## 3. What is the difference between `Pick` and `Omit`?

`Pick<T, Keys>` builds a type with only the listed keys. `Omit<T, Keys>` builds a type with everything except the listed keys.

```ts
type UserPreview = Pick<User, "id" | "name">;
// { id: number; name: string }

type NewUser = Omit<User, "id">;
// { name: string; email: string; role: "admin" | "member" }
```

A good practical example: a form creates a `NewUser` without an `id`, and the database adds the `id` afterwards.

## 4. What does `Record` do?

`Record<Keys, Value>` creates an object type with the given keys, all having the same value type.

```ts
type Role = "admin" | "member";

const permissions: Record<Role, string[]> = {
  admin: ["read", "write", "delete"],
  member: ["read"],
};
```

If you add a new role to the `Role` union and forget it in `permissions`, TypeScript reports an error. That is the main benefit over a loose `{ [key: string]: string[] }`.

## 5. What do `ReturnType` and `Parameters` do?

They extract types from a function type, so you do not duplicate them.

```ts
function createSession(userId: number, remember: boolean) {
  return { token: "abc", userId, expires: new Date() };
}

type Session = ReturnType<typeof createSession>;
// { token: string; userId: number; expires: Date }

type SessionArgs = Parameters<typeof createSession>;
// [userId: number, remember: boolean]
```

Remember `typeof createSession`. You pass the **type** of the function, not the function value.

## 6. What does `Awaited` do?

`Awaited<T>` unwraps a Promise type, including nested ones. It is useful for the result of an async function.

```ts
async function loadUser() { return { id: 1, name: "Sam" }; }

type Loaded = Awaited<ReturnType<typeof loadUser>>;
// { id: number; name: string }
```

Without `Awaited`, `ReturnType<typeof loadUser>` would be `Promise<{...}>`.

## 7. What is a mapped type, and how are utility types built?

A mapped type loops over the keys of another type and produces a new type. Most utility types are implemented this way. You can write `Partial` yourself:

```ts
type MyPartial<T> = {
  [K in keyof T]?: T[K];
};

type ReadonlyAll<T> = {
  readonly [K in keyof T]: T[K];
};
```

`keyof T` gives the union of keys; `[K in ...]` iterates; `T[K]` is the type at that key. Being able to write this from memory is a strong signal in an interview.

## 8. What is the difference between `any` and `unknown`?

`any` turns off type checking. You can do anything with it, including calling it or reading properties, and TypeScript will not complain, so bugs slip through. `unknown` is the type-safe version: it can hold any value, but you must narrow it before you use it.

```ts
function parse(input: unknown) {
  // input.toUpperCase();     // error: 'input' is of type 'unknown'
  if (typeof input === "string") {
    return input.toUpperCase(); // ok: narrowed to string
  }
  return null;
}
```

Use `unknown` for data you do not control, such as parsed JSON or values in a `catch` block. Avoid `any`.

## 9. What is type narrowing?

Narrowing is how TypeScript refines a wide type into a more specific one inside a block, based on checks in your code. The compiler follows the control flow.

```ts
function format(value: string | number | null) {
  if (value === null) return "none";          // narrowed away null
  if (typeof value === "number") return value.toFixed(2); // number here
  return value.trim();                         // string here
}
```

The built-in narrowing tools are `typeof`, `instanceof`, equality checks, truthiness checks, the `in` operator and discriminant properties.

## 10. What is a discriminated union?

A union of object types that share one property with a unique literal type, the "discriminant". Checking that property narrows the whole object.

```ts
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "rect"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle": return Math.PI * shape.radius ** 2;
    case "rect": return shape.width * shape.height;
  }
}
```

This pattern is excellent for state: `{ status: "loading" } | { status: "error"; message: string } | { status: "success"; data: Data }`. It makes impossible states impossible, for example "loading with data".

## 11. How do you check a union exhaustively?

Add a `default` branch that assigns the remaining value to `never`. If you add a new case to the union and forget to handle it, the code stops compiling.

```ts
function assertNever(x: never): never {
  throw new Error("Unexpected value: " + JSON.stringify(x));
}

function label(shape: Shape): string {
  switch (shape.kind) {
    case "circle": return "Circle";
    case "rect": return "Rectangle";
    default: return assertNever(shape); // error if a new kind is added and not handled
  }
}
```

## 12. What is a user-defined type guard?

A function whose return type is a **type predicate**, written `value is Type`. When the function returns `true`, TypeScript narrows the argument to that type in the calling code.

```ts
interface Cat { meow(): void }
interface Dog { bark(): void }

function isCat(pet: Cat | Dog): pet is Cat {
  return "meow" in pet;
}

function speak(pet: Cat | Dog) {
  if (isCat(pet)) pet.meow(); // pet is Cat
  else pet.bark();            // pet is Dog
}
```

The compiler trusts your check. If your logic is wrong, TypeScript will not catch it. That is why guards for outside data should be written carefully.

## 13. How do you safely type data that comes from an API?

TypeScript types disappear at runtime, so `const user = (await res.json()) as User` is only a promise to the compiler, not a check. For external data, validate at runtime and narrow from `unknown`:

```ts
function isUser(value: unknown): value is User {
  return (
    typeof value === "object" && value !== null &&
    typeof (value as User).id === "number" &&
    typeof (value as User).name === "string" &&
    typeof (value as User).email === "string"
  );
}

const data: unknown = await res.json();
if (!isUser(data)) throw new Error("Unexpected response shape");
// data is User from here on
```

In larger projects a schema validation library does this for you, but the principle is the same: do not trust the shape of data you did not create.

## 14. What does `as const` do?

It makes a value deeply read-only and infers the narrowest literal types.

```ts
const ROLES = ["admin", "member"] as const;
// readonly ["admin", "member"]

type Role = (typeof ROLES)[number];
// "admin" | "member"
```

This lets one array drive both the runtime list and the type, so they cannot drift apart.

## 15. What is the `satisfies` operator?

`satisfies` checks that a value matches a type without widening the value's inferred type. It catches typos while keeping specific literal types.

```ts
type Routes = Record<string, { path: string }>;

const routes = {
  home: { path: "/" },
  blog: { path: "/blog" },
} satisfies Routes;

routes.home.path; // string, and routes.contact would be an error
```

With a plain annotation (`const routes: Routes = ...`) you lose the knowledge of which keys exist.

## 16. What is the difference between `interface` and `type`?

Both describe object shapes and are interchangeable in most everyday code. Differences to mention:

- Interfaces can be **extended and merged**: declaring the same interface twice combines them (declaration merging).
- Type aliases can name **unions, intersections, tuples and primitives**, and use mapped or conditional types, which interfaces cannot.
- For public object shapes, interfaces give slightly clearer error messages; for unions and computed types you need `type`.

Rather than claim one is always better, say you follow the project convention and use `type` when you need a union or a computed type.

## 17. What does `keyof` do, and how is it used with generics?

`keyof T` produces the union of the keys of `T`. Combined with a generic constraint it gives type-safe property access:

```ts
function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user: User = { id: 1, name: "Sam", email: "s@x.com", role: "member" };
getProp(user, "name");   // string
getProp(user, "nope");   // error
```

The return type `T[K]` is exact: asking for `"id"` returns `number`, not `string | number`.

## Common mistakes

1. Using `any` to silence an error instead of fixing the type.
2. Using `as` to force a type where a check or type guard is needed.
3. Trusting API data because it has an interface.
4. Making everything optional with `Partial` when a smaller `Pick` expresses the intent better.
5. Using `enum` where a union of string literals would do and generate less code.
6. Forgetting exhaustive checks on discriminated unions.

## Quick revision checklist

- `Partial`, `Required`, `Readonly` change optionality; `Pick` and `Omit` choose keys; `Record` builds key-value types.
- `ReturnType`, `Parameters`, `Awaited` extract types from functions and Promises.
- Mapped types (`[K in keyof T]`) are how most utilities work.
- `unknown` forces you to narrow; `any` disables checking.
- Narrow with `typeof`, `instanceof`, `in`, equality and discriminants.
- Use a `never` check to make switches exhaustive.
- Type guards (`x is T`) narrow for the caller but the logic is yours to get right.
- Types do not exist at runtime: validate external data.

Keep going with [TypeScript interview questions and answers](/blog/typescript-interview-questions-and-answers).
