---
title: Responsive design and media queries
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Responsive design** means building one website that works well on **every screen size**, from a small phone to a large monitor. A responsive page rearranges itself instead of forcing people to pinch and zoom. **Media queries** are the CSS feature that lets you apply different rules depending on the screen.

## Think of water in a container

Water takes the shape of whatever container you pour it into. A responsive page does the same: it flows to fill a narrow phone screen, a wide laptop or a giant TV, and it still looks right. A non-responsive page is more like an ice block that only fits one container.

## Why it matters

Most web traffic today comes from phones. A site that only looks right on a desktop is broken for a large part of its visitors, and search engines also prefer mobile-friendly pages.

## The three ingredients

### 1. The viewport meta tag

In the `<head>` of your HTML, always include:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

Without it, phones pretend to be about 980px wide and shrink the whole page, so your CSS media queries never behave as you expect.

### 2. Flexible layouts

Avoid fixed pixel widths for big blocks. Use things that adapt:

- percentages and `fr` columns,
- `max-width` instead of `width`,
- Flexbox with `flex-wrap`,
- Grid with `repeat(auto-fit, minmax(...))`,
- relative units such as `rem`.

```css
.container {
  width: 90%;
  max-width: 1100px;
  margin: 0 auto;
}
```

### 3. Flexible images

```css
img {
  max-width: 100%;
  height: auto;
}
```

An image will never be wider than its container, and its shape stays correct. (For choosing different image files for different screens, see `srcset` in *Modern HTML*.)

## Media queries

A **media query** applies some CSS **only if a condition is true**:

```css
/* default styles for small screens */
.menu { display: block; }

/* when the screen is at least 768px wide */
@media (min-width: 768px) {
  .menu { display: flex; gap: 16px; }
}
```

The rules inside the curly braces apply **only** when the browser window is 768px or wider.

### `min-width` and `max-width`

- `(min-width: 768px)` means "768px **and wider**".
- `(max-width: 767px)` means "767px **and narrower**".

Modern CSS also allows a range syntax that reads more naturally:

```css
@media (width >= 768px) { ... }
@media (400px <= width <= 900px) { ... }
```

### Mobile first

The recommended approach is **mobile first**: write the simple, single-column phone layout as the default, then add `min-width` queries that **improve** the layout as the screen grows.

```css
.cards {
  display: grid;
  grid-template-columns: 1fr;           /* phones: one column */
  gap: 16px;
}

@media (min-width: 600px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1000px) {
  .cards { grid-template-columns: repeat(4, 1fr); }
}
```

Mobile first is simpler to write and keeps the page lighter on phones, since small screens only use the base styles.

## Choosing breakpoints

A **breakpoint** is a width where your layout changes. Common starting values are around **600px**, **768px**, **1024px** and **1280px**, but **do not chase specific devices**, because there are too many. Instead, make the page narrow and widen it slowly. Add a breakpoint **where the design starts to look bad**.

## Other things you can test

Media queries do not only check width:

```css
@media (orientation: landscape) { ... }                 /* wider than tall */
@media (prefers-color-scheme: dark) { ... }             /* the user chose dark mode */
@media (prefers-reduced-motion: reduce) { ... }         /* the user dislikes animation */
@media (hover: hover) { ... }                           /* the device has a real hover (a mouse) */
@media print { ... }                                    /* when printing the page */
```

These are about caring for the user as much as the screen: dark mode, reduced motion and touch devices are all part of being "responsive".

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

You can combine conditions with `and`, and list alternatives with a comma:

```css
@media (min-width: 768px) and (orientation: landscape) { ... }
```

## A complete example: a navigation that changes

```html
<nav class="nav">
  <a href="/">Home</a>
  <a href="/about">About</a>
  <a href="/contact">Contact</a>
</nav>
```

```css
.nav { display: flex; flex-direction: column; }      /* phone: a stack */
.nav a { padding: 12px; }

@media (min-width: 700px) {
  .nav { flex-direction: row; gap: 8px; }            /* wider: a bar */
}
```

## Fluid, not just stepped

Media queries make the layout **jump** at breakpoints. You can also make things change **smoothly** with `clamp()` and percentages:

```css
h1 { font-size: clamp(1.75rem, 1rem + 3vw, 3.5rem); }   /* rem + vw, so zoom still works */
.section { padding: clamp(1rem, 4vw, 4rem); }
```

Good responsive pages combine both: a flexible layout that mostly adapts by itself, with a few media queries for the larger changes.

## Testing your design

- **Browser DevTools:** press F12, then the **device toolbar** icon (a phone and tablet). Pick a device or drag the width.
- **Resize the window** and watch where it breaks.
- Test on a **real phone** when you can, because touch, speed and browser bars differ from the simulator.
- Test with larger text and zoom at 200%.

## Touch-friendly basics

- Make buttons and links **big enough to tap**: about 44 by 44 pixels is a good aim. The accessibility standard, WCAG 2.2, sets a minimum of 24 by 24 at level AA.
- Leave space between tappable things.
- Do not hide important features behind hover. A phone has no hover.
- Keep body text at least 16px.

## Common mistakes

- **Forgetting the viewport meta tag.**
- **Designing for desktop first** and cramming it onto a phone.
- **Fixed widths** (`width: 1200px`) that cause horizontal scrolling.
- **Breakpoints for individual devices** instead of for where the design breaks.
- **Hiding content on mobile** instead of reorganising it.
- **Horizontal scroll** from a wide image, table or long word. Use `max-width: 100%` and `overflow-wrap`.
- **Not testing on a real device.**

## Check yourself

1. In a mobile-first stylesheet, would you write `@media (min-width: 768px)` or `@media (max-width: 768px)` to add a two-column layout for larger screens? Why?
2. Your media queries work in a narrow desktop window but not on a real phone. What is probably missing?
3. How do you decide where to put a breakpoint?

## Answers

1. `min-width: 768px`. The phone layout is the default, and the query **adds** something when there is more room.
2. The viewport meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`.
3. Start narrow and widen the window slowly. Put a breakpoint where the design starts to look bad, not at the size of a certain phone.
