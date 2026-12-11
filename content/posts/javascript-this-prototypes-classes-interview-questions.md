---
title: "JavaScript this, prototypes and classes: interview questions and answers"
description: "How this is decided, how the prototype chain works, what class really is, and the call, apply and bind questions that trip people up."
date: "2026-12-11"
category: "JavaScript"
readTime: "11 min read"
links:
  - "MDN: this|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this"
  - "MDN: Inheritance and the prototype chain|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain"
  - "MDN: Classes|https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes"
  - "javascript.info: Prototypes, inheritance|https://javascript.info/prototypes"
---

`this` and prototypes are the parts of JavaScript that behave differently from most other languages, which is why interviewers keep asking about them. The good news is that a small set of rules explains almost every case. Learn the rules below and you can work out the answer to a puzzle instead of guessing.

## 1. What is `this` in JavaScript?

`this` is a value that refers to the object a function is being called on. The important point is that **it is decided by how a function is called, not where it is written**. The same function can have a different `this` on each call.

```js
function show() {
  console.log(this.name);
}

const a = { name: "A", show };
const b = { name: "B", show };

a.show(); // "A"
b.show(); // "B"
```

## 2. What are the rules that decide `this`?

Check them in this order:

1. **`new` call.** `new Foo()` makes `this` a brand new object.
2. **Explicit binding.** `fn.call(obj)`, `fn.apply(obj)` or a function returned by `fn.bind(obj)` sets `this` to `obj`.
3. **Method call.** `obj.fn()` sets `this` to `obj` (the object before the dot).
4. **Plain call.** `fn()` gives `undefined` in strict mode and modules (and the global object in sloppy mode scripts).
5. **Arrow functions** ignore all of the above and use the `this` of the surrounding scope where they were written.

If you can recite this list and apply it, you can answer most `this` questions.

## 3. Why does `this` get lost when you pass a method as a callback?

When you pull a method out of an object, the call no longer has the object in front of the dot, so rule 4 applies.

```js
const user = {
  name: "Sam",
  greet() { console.log("Hi " + this.name); },
};

user.greet();               // "Hi Sam"

const fn = user.greet;
fn();                       // "Hi undefined" (this is undefined/global)

setTimeout(user.greet, 0);  // same problem: called as a plain function
```

Fixes: wrap it in an arrow function (`setTimeout(() => user.greet(), 0)`), or bind it (`user.greet.bind(user)`).

## 4. How do arrow functions treat `this`?

Arrow functions do not have their own `this`. They capture it from the scope in which they are defined, and that cannot be changed later, not even with `call` or `bind`.

```js
const timer = {
  seconds: 0,
  start() {
    setInterval(() => {
      this.seconds++; // this is the timer object, because the arrow inherits it from start()
      console.log(this.seconds);
    }, 1000);
  },
};
timer.start();
```

If the callback were a regular `function () {}` the `this` would be wrong, which is exactly why arrows became popular for callbacks.

One consequence interviewers ask about: **do not use an arrow function as an object method** if you need `this` to be the object.

```js
const obj = {
  name: "X",
  arrow: () => console.log(this.name), // this is NOT obj
  regular() { console.log(this.name); }, // this is obj
};
```

## 5. What is the difference between `call`, `apply` and `bind`?

All three set `this` explicitly.

- `fn.call(thisArg, a, b)` calls the function now, with arguments listed one by one.
- `fn.apply(thisArg, [a, b])` calls the function now, with arguments in an array.
- `fn.bind(thisArg, a)` does not call it. It returns a **new function** with `this` (and optionally the first arguments) fixed.

```js
function intro(greeting, punctuation) {
  return `${greeting}, I am ${this.name}${punctuation}`;
}
const person = { name: "Ana" };

intro.call(person, "Hello", "!");     // "Hello, I am Ana!"
intro.apply(person, ["Hello", "!"]);  // "Hello, I am Ana!"
const bound = intro.bind(person, "Hi");
bound("?");                           // "Hi, I am Ana?"
```

A bound function cannot be re-bound. `bound.call(other)` still uses `person`.

## 6. Implement `bind` yourself

A common whiteboard task. A basic version:

```js
Function.prototype.myBind = function (context, ...preset) {
  const fn = this;
  return function (...args) {
    return fn.apply(context, [...preset, ...args]);
  };
};
```

Say that a complete version also supports being called with `new`, but that the simple version covers the usual interview expectation.

## 7. What is the prototype chain?

Every object has an internal link to another object called its **prototype**. When you read a property, JavaScript looks at the object itself first. If it is not there, it looks at the prototype, then the prototype's prototype, and so on until it reaches `null`. That path is the prototype chain.

```js
const animal = { eats: true };
const dog = Object.create(animal); // dog's prototype is animal
dog.barks = true;

console.log(dog.barks); // true  (own property)
console.log(dog.eats);  // true  (found on the prototype)
console.log(dog.flies); // undefined (not found anywhere in the chain)
```

You can read the link with `Object.getPrototypeOf(dog)`. The older `__proto__` accessor exists but you should prefer the function.

## 8. What is the difference between `prototype` and `__proto__`?

- `prototype` is a property on **constructor functions** (and classes). It is the object that will become the prototype of instances created with `new`.
- `__proto__` (or `Object.getPrototypeOf(obj)`) is the actual link from an **instance** to its prototype.

```js
function Person(name) { this.name = name; }
Person.prototype.hello = function () { return "Hi " + this.name; };

const p = new Person("Lee");
Object.getPrototypeOf(p) === Person.prototype; // true
p.hello(); // "Hi Lee": found through the chain
```

## 9. What does the `new` keyword do?

`new Foo(args)` performs four steps:

1. Creates a new empty object.
2. Sets that object's prototype to `Foo.prototype`.
3. Calls `Foo` with `this` set to the new object.
4. Returns the new object (unless `Foo` explicitly returns a different object).

You may be asked to write it:

```js
function myNew(Constructor, ...args) {
  const obj = Object.create(Constructor.prototype);
  const result = Constructor.apply(obj, args);
  return result !== null && (typeof result === "object" || typeof result === "function") ? result : obj;
}
```

## 10. Is `class` a new object model?

No. A JavaScript `class` is mostly **syntax over prototypes**. Methods you write in a class are placed on `ClassName.prototype`, and `extends` sets up the prototype chain for you.

```js
class Animal {
  constructor(name) { this.name = name; }
  speak() { return `${this.name} makes a sound`; }
}

class Dog extends Animal {
  speak() { return `${super.speak()}: woof`; }
}

const d = new Dog("Rex");
d.speak(); // "Rex makes a sound: woof"

typeof Animal; // "function"
Object.getPrototypeOf(Dog) === Animal; // true
```

Two real differences from old constructor functions: classes cannot be called without `new`, and class bodies run in strict mode.

## 11. What are own properties vs inherited properties?

An **own** property lives directly on the object. An **inherited** property comes from the prototype chain. Use `Object.hasOwn(obj, "key")` (or `obj.hasOwnProperty("key")`) to check for own properties. A `for...in` loop visits inherited enumerable properties too, so filter when needed. `Object.keys(obj)` returns own enumerable keys only.

```js
const parent = { inherited: 1 };
const child = Object.create(parent);
child.own = 2;

for (const key in child) console.log(key); // "own", "inherited"
Object.keys(child);                        // ["own"]
Object.hasOwn(child, "inherited");         // false
```

## 12. What is property shadowing?

If an object has a property with the same name as one on its prototype, the own property wins. Reading `obj.x` stops at the first match in the chain. Assigning `obj.x = 1` creates (or updates) an **own** property and does not change the prototype.

```js
const base = { count: 0 };
const a = Object.create(base);
a.count = 5;     // creates own property on a
base.count;      // still 0
```

## 13. Why should arrays or objects not be put on a prototype as shared data?

Because the prototype object is shared by every instance. Mutating it affects all of them.

```js
function Cart() {}
Cart.prototype.items = []; // shared by every cart (bug)

const c1 = new Cart();
const c2 = new Cart();
c1.items.push("book");
console.log(c2.items); // ["book"] unexpected
```

Create per-instance data in the constructor instead (`this.items = []`).

## 14. What are private fields in classes?

Fields that start with `#` are truly private and can be used only inside the class body.

```js
class Counter {
  #value = 0;
  increment() { return ++this.#value; }
  get value() { return this.#value; }
}

const c = new Counter();
c.increment();
c.value;   // 1
c.#value;  // SyntaxError: private field
```

This is stronger than the old convention of prefixing a name with an underscore, which is only a hint.

## 15. Predict the output

```js
const obj = {
  name: "obj",
  regular() { return this.name; },
  arrow: () => typeof this,
  nested() {
    return [1, 2].map(function () { return this === undefined; });
  },
};

console.log(obj.regular());
console.log(obj.arrow());
console.log(obj.nested());
```

- `obj.regular()` is `"obj"`: a method call, `this` is `obj`.
- `obj.arrow()` depends on the surrounding scope. At the top level of a module `this` is `undefined`, so `typeof this` is `"undefined"`. In a classic browser script it is the global object, so the result is `"object"`. A good answer states this dependence.
- `obj.nested()` returns `[true, true]` in strict mode (modules and classes), because the callback to `map` is a plain function call. In sloppy mode `this` would be the global object and the result would be `[false, false]`.

The skill being tested is stating which rule applies, not memorizing results.

## Quick revision checklist

- `this` depends on how a function is called, not where it is defined.
- Order of rules: `new`, explicit (`call`/`apply`/`bind`), method call, plain call, with arrows inheriting from the outer scope.
- Extracted methods lose `this`; fix with an arrow wrapper or `bind`.
- `bind` returns a new function and cannot be re-bound.
- Objects link to a prototype; property lookup walks the chain until `null`.
- `prototype` belongs to constructors; `Object.getPrototypeOf` reads an instance's link.
- `class` is syntax over prototypes; methods live on the prototype.
- Do not store shared mutable data on a prototype.
- Use `#private` for real encapsulation.

Continue with the next topic: [JavaScript closures and the event loop](/blog/javascript-closures-and-event-loop), or try the [JavaScript interview questions and answers](/blog/javascript-interview-questions-and-answers) hub.
