---
title: Modern CSS
reviewed: 2026-12-30
reviewEveryMonths: 6
---

CSS has changed a lot in the last few years. Things that once needed JavaScript, a preprocessor or a clumsy hack, such as selecting a parent, nesting rules, adapting to a container, or fluid typography, now work natively. This note is a tour of the most useful modern features and the habits that go with them.

## Think of a toolbox that kept growing

The old toolbox had a hammer and a screwdriver, and you made everything else with them. The new one has power tools. You do not need to throw the old tools away, but knowing the new ones saves a lot of time.

> Browsers add features steadily. Before relying on something recent, check support on **MDN Web Docs** or **caniuse.com**, and consider a fallback with `@supports`.

## 1. `:is()`, `:where()` and `:not()`: shorter selectors

`:is()` takes a **list** and matches any of them, so you do not repeat yourself.

```css
/* before */
header a:hover, nav a:hover, footer a:hover { color: crimson; }

/* now */
:is(header, nav, footer) a:hover { color: crimson; }
```

`:where()` does the same, but contributes **zero specificity**, which makes it perfect for default styles that are easy to override (see *Cascade, inheritance and specificity*).

```css
:where(h1, h2, h3) { margin-block: 0.5em; }
```

## 2. `:has()`: select a parent (finally)

`:has()` picks an element **based on what is inside it** or what follows it.

```css
.card:has(img) { padding: 0; }                       /* only cards that contain an image */
form:has(input:invalid) button { opacity: 0.5; }     /* dim the button if any field is invalid */
label:has(input:checked) { font-weight: bold; }      /* style a label whose checkbox is ticked */
```

It is one of the most powerful selectors ever added, because it lets CSS react to the state of its children.

## 3. Native nesting

You can write rules **inside** other rules, as in preprocessors, but with plain CSS:

```css
.card {
  padding: 1rem;
  border: 1px solid #ddd;

  h2 { margin: 0; }                /* .card h2 */
  &:hover { border-color: gray; }  /* .card:hover */
  & .badge { color: crimson; }     /* .card .badge */

  @media (min-width: 700px) {
    padding: 2rem;
  }
}
```

The `&` stands for the parent selector. Nesting keeps related styles together, but do not nest deeply, because it makes specificity high and rules hard to read.

## 4. Container queries: respond to the parent, not the screen

A media query looks at the **window**. A **container query** looks at the size of the **component's own container**, so a card can adapt wherever it is placed: in a wide main column or in a narrow sidebar.

```css
.card-wrap {
  container-type: inline-size;     /* make this element a query container */
}

.card { display: block; }

@container (min-width: 400px) {
  .card { display: flex; gap: 1rem; }   /* side by side when its container is wide enough */
}
```

This makes truly reusable components.

## 5. Fluid sizes with `clamp()`

```css
h1   { font-size: clamp(2rem, 1.2rem + 3vw, 4rem); }
.box { padding: clamp(1rem, 4vw, 3rem); }
```

The value grows smoothly with the screen, between a minimum and a maximum. (Mixing `rem` with `vw`, as in the heading, keeps the text responsive to the user's own font settings too.)

## 6. `aspect-ratio` and `object-fit`

```css
.video { aspect-ratio: 16 / 9; width: 100%; }

img.cover {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;        /* fill the box, cropping if needed, without squashing */
}
```

`aspect-ratio` keeps a box in proportion (no more padding hacks). `object-fit` controls how an image or video fits inside its box (`cover`, `contain`).

## 7. Logical properties: layouts for every language

Instead of `left` and `right`, use **inline** (the reading direction) and **block** (the stacking direction). In English, inline is left to right. In Arabic or Hebrew, it is right to left, and the layout flips automatically.

| Physical | Logical |
| --- | --- |
| `margin-left`, `margin-right` | `margin-inline` |
| `margin-top`, `margin-bottom` | `margin-block` |
| `padding-left` | `padding-inline-start` |
| `width`, `height` | `inline-size`, `block-size` |
| `top`, `right`, `bottom`, `left` | `inset-block`, `inset-inline` |
| `text-align: left` | `text-align: start` |

```css
.card { padding-inline: 1rem; margin-block: 2rem; }
```

## 8. Dark mode and user preferences

```css
:root { color-scheme: light dark; }     /* let the browser style form controls and scrollbars for both */

@media (prefers-color-scheme: dark) {
  :root { --bg: #121212; --text: #eee; }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

The `light-dark()` function saves you a media query. It picks one of two colours, and it needs `color-scheme` to be set:

```css
:root { color-scheme: light dark; }
body  { background: light-dark(#ffffff, #121212); color: light-dark(#222222, #eeeeee); }
```

Good CSS adapts to the **person**: their colour scheme, motion settings, text size and contrast preferences. Combined with *CSS variables*, this is straightforward.

## 9. Better focus and small helpers

```css
:focus-visible { outline: 3px solid dodgerblue; outline-offset: 2px; }   /* a clear ring for keyboard users only */

html { scroll-behavior: smooth; }                      /* smooth in-page jumps */
input[type="checkbox"] { accent-color: royalblue; }    /* tint the native checkbox, radio and range */
.panel { scroll-margin-top: 80px; }                    /* leave room for a fixed header when jumping to it */
.mix { background: color-mix(in srgb, royalblue 70%, white); }   /* mix two colours */
```

## 10. Cascade layers: `@layer`

`@layer` lets you declare an **order of priority between groups of styles**, no matter how specific the selectors inside them are. For example, your own styles can always beat a library's, without `!important`.

```css
@layer reset, base, components, utilities;

@layer base       { a { color: royalblue; } }
@layer components { .link { color: crimson; } }
```

Later layers win over earlier ones, regardless of specificity.

**One surprise:** normal styles that are in **no** layer beat **all** the layers. So if you put half of your CSS in layers and forget the rest, the forgotten part always wins:

```css
@layer components { #save.button { color: white; } }
button { color: black; }     /* no layer, so this wins, even against an ID */
```

This is useful with a library: put the library in a layer, and your own unlayered styles beat it easily. With `!important` the order is reversed, and the **earlier** layer wins. Layers are mostly used in larger projects.

## 11. Better line breaks: `text-wrap`

```css
h1, h2 { text-wrap: balance; }   /* lines of similar length, no lonely last word */
```

`balance` is for short text such as headings. The browser ignores it for long paragraphs.

## 12. The newest tools

These are worth knowing, but check support before you depend on them. This is the state in December 2026:

| Feature | What it does | Support |
| --- | --- | --- |
| **View transitions** | Animates the change between two states or two pages | All major browsers since late 2025 |
| **`@scope`** | Limits rules to one part of the page | All major browsers since early 2026 |
| **Scroll-driven animations** | Links an animation to the scroll position, with no JavaScript | Complete only in late 2026 |
| **Anchor positioning** | Attaches a tooltip or menu to another element | Complete only in December 2026 |
| **`if()`** | Chooses a value inside a declaration | Not in all browsers yet |

Two short tastes:

```css
/* rules for img inside .card, but not inside .card-content */
@scope (.card) to (.card-content) {
  img { border-radius: 8px; }
}

/* a reading progress bar that follows the scroll */
@supports (animation-timeline: scroll()) {
  .progress {
    position: fixed;
    inset: 0 0 auto;
    height: 4px;
    background: royalblue;
    transform-origin: left;
    animation: grow linear both;
    animation-timeline: scroll();
  }
}

@keyframes grow { from { transform: scaleX(0); } }
```

A feature that has just reached every browser is still missing for people who have not updated. Use it for a nice extra, never for something the page needs.

## Using new features safely

- **Check support.** MDN shows a **Baseline** label. "Newly available" means that every major browser has it now. "Widely available" means that they have all had it for at least two and a half years, so it is safe for almost everyone.
- **Add a fallback** for important features:

```css
.card { background: #eee; }                      /* works everywhere */

@supports (background: color-mix(in srgb, red, blue)) {
  .card { background: color-mix(in srgb, royalblue 20%, white); }
}
```

  Browsers that do not understand the `@supports` condition simply skip the block.
- **Progressive enhancement:** make sure the page works with the basics, and let modern features improve it.
- **Keep learning.** Following MDN's "what's new" and the CSS posts of browser teams is a good habit.

## A modern starter stylesheet

```css
*, *::before, *::after { box-sizing: border-box; }

:root {
  color-scheme: light dark;
  --space: 1rem;
  --radius: 8px;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

img { max-width: 100%; height: auto; display: block; }

:focus-visible { outline: 3px solid dodgerblue; outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
```

## Common mistakes

- **Using a brand-new feature with no fallback** for something important.
- **Deep nesting,** which recreates the specificity problems of old CSS.
- **Using `:has()` on huge, frequently changing parts of the page** without care for performance.
- **Container queries without `container-type`** on the container, so nothing happens.
- **Sticking with physical `left` and `right`** for layouts that need to work in right-to-left languages.
- **Leaving out `color-scheme`,** so form controls stay light in dark mode.
- **Treating "modern" as "better".** Simple, readable CSS beats clever CSS.

## Check yourself

1. You want a product card to switch from stacked to side by side whenever **its own container** is wider than 400px, even in a narrow sidebar. Which two features do you need?
2. How do you give a border only to those cards that contain an image?
3. You use nesting and write `&:hover` inside `.card`. What does it mean?
4. A feature is "Baseline: newly available". Can you use it for the main menu of a shop?

## Answers

1. `container-type: inline-size` on the element around the card, and an `@container (min-width: 400px)` rule for the card.
2. `.card:has(img) { border: 1px solid gray; }`.
3. `.card:hover`. The `&` stands for the outer selector.
4. Only with a fallback. Every major browser has it now, but some customers have not updated yet, and the menu must work for them. "Widely available" is the safer label.
