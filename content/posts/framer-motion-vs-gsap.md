---
title: "Framer Motion vs GSAP: which should you use?"
description: "A practical comparison of the two most popular animation libraries for React, and how to answer in an interview."
date: "2026-10-21"
category: "Framer Motion"
readTime: "8 min read"
links:
  - "Motion (Framer Motion) docs|https://motion.dev/docs"
  - "GSAP documentation|https://gsap.com/docs/v3/"
  - "Accessible animation (MDN)|https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion"
---

## The short answer

Framer Motion is declarative and React-native. GSAP is imperative and extremely powerful for sequenced, timeline-based work. Neither is better in every case.

The difference comes down to who owns the animation. With Framer Motion you describe states (`initial`, `animate`, `exit`) and the library works out the transition when React state or props change. With GSAP you write instructions ("move this, then that, at this time") and you decide when they run and how they clean up. Declarative code fits the way React already thinks about UI. Imperative code gives you more control over time.

A note on naming: Framer Motion was renamed Motion, and the library now also ships as the `motion` package, with React components imported from `motion/react`. The older `framer-motion` package name is still widely used, and the examples in this post use it. Check the [Motion docs](https://motion.dev/docs) for the current install and import instructions before starting a new project.

## When Framer Motion fits

Component-level animation: mount and unmount transitions with `AnimatePresence`, hover and tap gestures, drag, and shared layout animations with the `layout` prop.

```tsx
<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
```

The strongest reason to pick it is exit animations. React removes an element from the DOM immediately when it unmounts, so animating it out normally needs extra bookkeeping. `AnimatePresence` keeps the element around until its `exit` animation finishes. Layout animations are the other standout: when a component changes size or position because of state, the `layout` prop animates between the two layouts for you.

Variants let a parent coordinate its children without any timeline code:

```tsx
import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
};

export function Features({ items }: { items: string[] }) {
  return (
    <motion.ul variants={container} initial="hidden" animate="show">
      {items.map((text) => (
        <motion.li key={text} variants={item}>
          {text}
        </motion.li>
      ))}
    </motion.ul>
  );
}
```

The parent sets the stage and each child inherits the variant names, so adding a fifth item needs no change to the animation code.

## When GSAP fits

Complex timelines, scroll-driven storytelling with ScrollTrigger, SVG animation, and precise control over sequencing.

A GSAP timeline is an object you can pause, reverse, scrub, nest and seek. That is hard to match when many animations must stay in sync, such as an intro sequence where a headline, an illustration and a button overlap by exact amounts. ScrollTrigger can pin sections, scrub an animation to scroll position and create start and end markers. GSAP also handles SVG attributes, motion paths and text splitting through its plugin ecosystem. Check the [GSAP documentation](https://gsap.com/docs/v3/) and licensing page for which plugins are available to you.

In React, use the official `useGSAP` hook from `@gsap/react`. It handles cleanup when the component unmounts, which is the part people most often get wrong with plain `useEffect`.

```tsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(".title", { y: 30, opacity: 0, duration: 0.6 });
      gsap.from(".card", {
        y: 40,
        opacity: 0,
        stagger: 0.1,
        scrollTrigger: { trigger: ".card", start: "top 80%" },
      });
    },
    { scope: root } // selectors like ".title" only match inside this ref
  );

  return (
    <div ref={root}>
      <h1 className="title">Hello</h1>
      <div className="card">One</div>
      <div className="card">Two</div>
    </div>
  );
}
```

The `scope` option limits selector text to descendants of `root`, and `useGSAP` reverts every animation and ScrollTrigger created inside the callback when the component unmounts. If you create animations later, for example inside a click handler, wrap the handler with the `contextSafe` function the hook provides so those animations are cleaned up too. For more on GSAP-specific questions, see [GSAP animation interview questions](/blog/gsap-animation-interview-questions).

## Can you use both?

Yes, but give each its own elements. Two libraries animating the same property on the same node will fight.

A practical split is Framer Motion for UI components such as modals, menus and list items, and GSAP for one marketing section with a long scroll sequence. The cost is bundle size, because you ship both libraries. Keep that cost in mind, and consider loading the GSAP section lazily, as covered in [React performance optimization](/blog/react-performance-optimization).

## Scroll animation in Framer Motion

Framer Motion is not limited to simple transitions. `useScroll` and `useTransform` map scroll progress to values, which covers many parallax and progress-bar effects without GSAP.

```tsx
import { motion, useScroll, useTransform } from "framer-motion";

export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return <motion.div style={{ scaleX, transformOrigin: "0 50%" }} className="progress-bar" />;
}
```

Because the value is a motion value, it updates the DOM without re-rendering the React component on every scroll event. That is one of the library's main performance advantages. Reach for GSAP's ScrollTrigger when you need pinning, complex scrubbed timelines or several sections choreographed together.

## What should you say in an interview?

Explain the trade-off: developer ergonomics and React integration versus control and timeline power, then name the project that decides it.

A strong answer has three parts. First, state the model: declarative state-driven animation versus imperative timelines. Second, give a concrete example for each: exit animations and layout changes for Framer Motion, a scrubbed multi-step scroll sequence for GSAP. Third, mention the practical costs: bundle size, cleanup in React, and accessibility. An answer that picks a winner without a project in mind sounds like a preference, not an engineering decision. If asked about performance, say that animating `transform` and `opacity` is cheap because the browser can often handle them without relayout, while animating `width`, `top` or `margin` forces layout work. [How browsers render a page: reflow and repaint](/blog/how-browsers-render-a-page-reflow-repaint) explains why.

## Example: Framer Motion list with exit animation

```tsx
import { AnimatePresence, motion } from "framer-motion";

function List({ items }: { items: string[] }) {
  return (
    <ul>
      <AnimatePresence>
        {items.map((item) => (
          <motion.li key={item} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            {item}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
```

Each child needs a stable `key`. `AnimatePresence` uses the key to detect which child was removed. Using the array index as a key breaks exit animations when the list reorders.

## Example: the same idea as a GSAP timeline

```js
gsap.timeline()
  .from(".title", { y: 30, opacity: 0 })
  .from(".card", { y: 30, opacity: 0, stagger: 0.1 }, "-=0.2")
  .to(".badge", { scale: 1.1, yoyo: true, repeat: 1 });
```

The string `"-=0.2"` is a position parameter: start this tween 0.2 seconds before the previous one ends. Position parameters are what make timelines readable compared with manually adding delays.

## Respect reduced motion

Some users set an operating-system preference to reduce motion. Both libraries can respect it, and it is an easy point to raise in an interview.

```tsx
import { MotionConfig } from "framer-motion";

// Framer Motion: disable transform and layout animations for users who ask
<MotionConfig reducedMotion="user">{children}</MotionConfig>;
```

```js
// GSAP: only run heavy animation when motion is allowed
gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".card", { y: 40, opacity: 0, stagger: 0.1 });
});
```

See [web accessibility interview questions](/blog/web-accessibility-interview-questions) for the wider picture, and the MDN link above for the media query itself.

## Common mistakes

- Animating the same property on the same element with both libraries.
- Using plain `useEffect` with GSAP and forgetting cleanup, so animations and ScrollTriggers pile up on re-render or Strict Mode double invocation. Use `useGSAP`.
- Targeting selectors without a scope, so an animation hits matching elements in other components.
- Forgetting `AnimatePresence` around conditionally rendered elements, so `exit` never plays.
- Using index keys on animated lists.
- Animating layout properties such as `width` or `top` when `transform` would do.
- Ignoring `prefers-reduced-motion`.
- Reaching for a library when a CSS transition would be enough for a simple hover effect.
- Not checking current docs: both libraries have changed package names, imports and licensing details, so verify before copying old snippets.

## Quick decision guide

- Mount and unmount, gestures, layout changes: Framer Motion.
- Long sequences, scroll storytelling, SVG: GSAP.
- Simple hover effects: plain CSS transitions are enough.

## Quick revision checklist

- Framer Motion: declarative, state-driven, excellent for exit and layout animation.
- GSAP: imperative, timelines, ScrollTrigger, SVG.
- Motion for React is the new name of Framer Motion; confirm imports in the docs.
- In React, use `useGSAP` with a `scope` for safe cleanup.
- Never let two libraries animate the same property on one node.
- Prefer `transform` and `opacity`; respect reduced motion.
- Explain your choice with a specific project, not a preference.
