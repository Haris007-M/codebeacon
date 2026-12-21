---
title: "Modern CSS Features Every Frontend Developer Should Know (With Interview Questions)"
description: "Container queries, :has(), CSS nesting, cascade layers, subgrid, dvh units, color-mix and the popover attribute: what each solves, short code examples, browser support advice and the interview questions about them."
date: "2026-12-21"
category: "Frontend"
readTime: "10 min read"
keywords:
  - "modern css features"
  - "css container queries"
  - "css has selector"
  - "css nesting"
  - "css cascade layers"
  - "css interview questions 2026"
links:
  - "MDN: Container queries|https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries"
  - "MDN: :has()|https://developer.mozilla.org/en-US/docs/Web/CSS/:has"
  - "MDN: CSS nesting|https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_nesting"
  - "MDN: @layer|https://developer.mozilla.org/en-US/docs/Web/CSS/@layer"
  - "Can I use|https://caniuse.com/"
---

CSS has changed more in the last few years than in the decade before. Features that once needed JavaScript or a preprocessor are now built in. Interviewers ask about them to see whether your CSS knowledge stopped at floats and Flexbox.

This guide covers the features you are most likely to be asked about, with a small example each. Browser support keeps improving, so check [Can I use](https://caniuse.com/) and [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS) before relying on a feature in production. If you need the classics first, read CSS specificity and the box model and Flexbox vs Grid.

## 1. What are container queries and why are they better than media queries for components?

A media query responds to the **viewport** width. A container query responds to the width of the **component's container**. That makes a component responsive wherever you place it: the same card can be wide in a main column and compact in a sidebar, with no page-level knowledge.

```css
.card-wrap { container-type: inline-size; }

.card { display: grid; gap: 1rem; }

@container (min-width: 480px) {
  .card { grid-template-columns: 160px 1fr; }
}
```

Mark the parent with `container-type`, then write `@container` rules for its children. Use media queries for page layout and container queries for reusable components. Related: responsive design interview questions.

## 2. What does the `:has()` selector do?

`:has()` is often called the "parent selector": it selects an element based on what it *contains* or what follows it.

```css
/* a card that contains an image gets a different layout */
.card:has(img) { grid-template-columns: 200px 1fr; }

/* a form group that contains an invalid input */
.field:has(input:invalid) label { color: crimson; }

/* style the page when a modal is open */
body:has(dialog[open]) { overflow: hidden; }
```

It removes many cases where you used to toggle a class with JavaScript. A caution: very broad `:has()` selectors on large documents can be slow, so keep them specific.

## 3. What is native CSS nesting?

You can nest rules inside each other without Sass or another preprocessor.

```css
.nav {
  display: flex;
  gap: 1rem;

  a {
    color: inherit;
    &:hover { text-decoration: underline; }
    &[aria-current="page"] { font-weight: 700; }
  }

  @media (max-width: 640px) {
    flex-direction: column;
  }
}
```

The `&` stands for the parent selector. Native nesting is part of the cascade, and specificity is calculated as if you wrote the full selector, so deep nesting still creates high specificity. Keep it to two or three levels.

## 4. What are cascade layers (`@layer`)?

Layers let you control **which group of styles wins**, independent of selector specificity. You declare the order once, and a rule in a later layer beats a rule in an earlier layer even if the earlier one has a more specific selector.

```css
@layer reset, base, components, utilities;

@layer reset { * { margin: 0; box-sizing: border-box; } }
@layer components { .btn { padding: .6rem 1rem; background: teal; } }
@layer utilities { .p-0 { padding: 0; } }   /* always beats .btn */
```

This solves the classic problem of third-party CSS or a design system overriding your styles, or the reverse, without `!important` or specificity wars. Unlayered styles beat layered ones, which surprises many people.

## 5. What is subgrid?

A grid item can be a grid too, but normally its inner tracks are independent of the parent. `subgrid` lets a nested grid **reuse the parent's tracks**, so content in different cards aligns.

```css
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }

.card {
  display: grid;
  grid-row: span 3;
  grid-template-rows: subgrid;   /* title, body, footer line up across cards */
}
```

Typical use: cards where the title, text and button rows line up even when the text lengths differ.

## 6. What are `dvh`, `svh` and `lvh` units?

On mobile browsers the address bar appears and disappears, so `100vh` can be taller than the visible area. The newer viewport units fix this:

- `svh`: the **small** viewport (address bar visible);
- `lvh`: the **large** viewport (address bar hidden);
- `dvh`: the **dynamic** viewport, which updates as the bar shows or hides.

```css
.hero { min-height: 100dvh; }
```

Use `dvh` for full-height sections, and keep a `vh` fallback line above it if you support older browsers. See also vh vs dvh.

## 7. How do `clamp()` and fluid type work?

`clamp(min, preferred, max)` picks a value that grows with the viewport but never goes below the minimum or above the maximum.

```css
h1 { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 3.5rem); }
.section { padding-block: clamp(2rem, 6vw, 5rem); }
```

It replaces many breakpoint-based font and spacing rules. Keep some `rem` in the preferred value so text still responds to the user's font-size settings, which matters for accessibility.

## 8. What are logical properties?

Instead of `margin-left`, `padding-top` and `width`, logical properties use the writing direction: `margin-inline-start`, `padding-block`, `inline-size`. They make a layout work correctly in right-to-left languages and vertical writing modes without a separate stylesheet.

```css
.alert { padding-block: .75rem; padding-inline: 1rem; border-inline-start: 4px solid orange; }
```

## 9. What does `color-mix()` and the `oklch()` colour space give you?

`color-mix()` blends two colours in CSS, which lets you derive hover states or tints from one brand variable.

```css
:root { --brand: #0f766e; }
.btn:hover { background: color-mix(in srgb, var(--brand), black 15%); }
.tint { background: color-mix(in srgb, var(--brand) 12%, white); }
```

`oklch()` describes colour by lightness, chroma and hue in a perceptually even way, so changing one value changes brightness predictably. That makes it popular for generating accessible palettes. Always verify the contrast ratio of the result.

## 10. What is the `popover` attribute and the `<dialog>` element?

HTML now has built-in support for popups, so many "custom dropdown" scripts are unnecessary.

```html
<button popovertarget="tip">Info</button>
<div id="tip" popover>Closes on Escape or an outside click.</div>
```

The `popover` attribute gives you top-layer rendering, light dismiss (outside click and Escape) and correct focus behaviour with little code. `<dialog>` with `showModal()` provides a real modal with a backdrop and focus trapping. Both improve accessibility compared with hand-built versions, but you still need good labels and focus management.

## 11. What about animations tied to scroll, and view transitions?

- **View Transitions API** lets the browser animate between two states of the page (for example, a list item expanding into a detail view) with a few lines of CSS and one JavaScript call. Support has been growing, so feature-detect it.
- **Scroll-driven animations** link an animation's progress to scroll position in CSS (`animation-timeline: scroll()` or `view()`), replacing some scroll-listener JavaScript. Support is not universal yet, so use it as progressive enhancement.

Whatever you animate, respect `prefers-reduced-motion` and prefer `transform` and `opacity`, as explained in [Core Web Vitals guide](/blog/core-web-vitals-explained-lcp-inp-cls).

## How to use new CSS safely

1. Check support on MDN or Can I use for your audience.
2. Write the baseline version first, then enhance with `@supports` when a feature has no good fallback.
3. Keep fallbacks simple: a `vh` line before `dvh`, a fixed colour before `color-mix()`.

```css
.hero { min-height: 100vh; min-height: 100dvh; }

@supports (selector(:has(*))) {
  .card:has(img) { grid-template-columns: 200px 1fr; }
}
```

## What interviewers look for

- **You know the "why".** "Container queries let a component adapt to the space it is given" is better than quoting syntax.
- **You pick the right tool.** Media queries for page layout, container queries for components, layers for override control.
- **You think about support and fallbacks.** Progressive enhancement is a sign of experience.
- **You connect CSS to accessibility and performance.** Reduced motion, readable contrast, cheap animation properties.

## Quick revision checklist

- Container queries respond to the container; media queries respond to the viewport.
- `:has()` selects by contents; keep it specific.
- Native nesting uses `&`; specificity still adds up.
- `@layer` controls which group of styles wins regardless of specificity.
- `subgrid` aligns nested content to the parent's tracks.
- Use `dvh` for full-height mobile sections; use `clamp()` for fluid type and spacing.
- Logical properties support right-to-left and vertical text.
- `popover` and `<dialog>` replace many custom popup scripts.
- Feature-detect with `@supports`, and respect `prefers-reduced-motion`.
- Drill the answers in the [CSS & HTML flashcards](/practice).
