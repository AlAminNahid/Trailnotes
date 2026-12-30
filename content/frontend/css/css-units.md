---
title: CSS units
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Whenever you give CSS a size (a width, a font size, a gap), you write a number **and a unit**. The unit decides what the number means. Choosing the right unit is the difference between a page that adapts to any screen and a page that breaks on a phone.

## Think of measuring a table

You can say "the table is 150 centimetres long" (a fixed measure), "the table is half the length of the room" (relative to something else), or "the table is two arm-lengths" (relative to a person). Each way is useful in a different situation. CSS units come in the same two families: **absolute** and **relative**.

## Absolute units

### `px` (pixels)

The unit you will see most. On screens, one CSS pixel is a small, fixed size, and the browser adjusts for high-resolution screens for you.

```css
.box { width: 200px; border: 1px solid black; }
```

Pixels are fine for things that should stay fixed, such as thin borders, shadows and icons. They are a poor choice for font sizes and for layout widths, because they do not adapt.

There are other absolute units (`cm`, `mm`, `in`, `pt`) but they are meant for print, and you will rarely use them on screen.

## Relative units

Relative units are measured against something else, so they **scale** when that thing changes.

### `%` (percent)

A percentage of the **parent's** value, usually its width.

```css
.column { width: 50%; }    /* half of the parent's width */
```

What it is "a percent of" depends on the property: `width` uses the parent's width, `height` uses the parent's height (if it has one), and `font-size` uses the parent's font size.

### `em`

Relative to the **font size**. For most properties, `1em` is the font size of the element itself. For `font-size` itself, it is the **parent's** font size.

```css
.button {
  font-size: 20px;
  padding: 0.5em 1em;     /* 10px top and bottom, 20px left and right */
}
```

The padding grows if the font size grows, which makes a component scale as a unit. The catch is that `em` **compounds** when nested:

```css
ul { font-size: 1.5em; }     /* 1.5 times the parent */
```

A list inside a list inside a list would grow 1.5 times each time, which gets out of hand.

### `rem` ("root em")

Relative to the font size of the **root element** (`<html>`), which is 16px by default in browsers. It does not compound, so it is predictable.

```css
html { font-size: 100%; }          /* respect the user's browser setting (usually 16px) */
h1   { font-size: 2.5rem; }        /* 40px at the default */
p    { font-size: 1rem; }          /* 16px */
.card { padding: 1.5rem; }         /* 24px */
```

**`rem` is the best unit for font sizes and spacing.** If a visitor changes their browser's default text size (many people with weak eyesight do), every `rem` value scales with it. With `px`, it does not.

A friendly note: `1rem` is 16px by default, so `0.5rem` is 8px, `1.25rem` is 20px, and `2rem` is 32px.

### `vw` and `vh`: the viewport

The **viewport** is the visible area of the browser window.

- `1vw` is 1% of the viewport **width**.
- `1vh` is 1% of the viewport **height**.

```css
.hero { height: 100vh; }          /* as tall as the window */
.banner { width: 50vw; }          /* half the window width */
```

On mobile browsers, `100vh` can be taller than the visible area because the address bar slides in and out. Newer units fix this: `dvh` (dynamic viewport height), `svh` (the small one, with the bars showing) and `lvh` (the large one). `min-height: 100dvh` is a good choice for full-screen sections.

### `ch`

The width of the character "0" in the current font. It is perfect for limiting line length (`max-width: 65ch`).

### `fr`

A **fraction of the free space** in a CSS Grid. It is covered in the *CSS Grid* note (`grid-template-columns: 1fr 2fr`).

### Unitless numbers

Some properties use plain numbers with no unit: `line-height: 1.6`, `opacity: 0.5`, `flex: 1`, `z-index: 10`. A zero **length** needs no unit either (`margin: 0`). A zero **time** does (`transition-delay: 0s`), and so does a zero that you add inside `calc()` (`calc(100% - 0px)`).

## Doing maths: `calc()`, `min()`, `max()`, `clamp()`

CSS can calculate, even mixing units:

```css
.sidebar { width: calc(100% - 250px); }    /* the rest of the row after a 250px column */
.box     { width: min(90%, 600px); }       /* the smaller of the two */
.panel   { width: max(300px, 30%); }       /* the larger of the two */
h1       { font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem); }
```

- Spaces around `+` and `-` inside `calc()` are required (`calc(100% - 20px)`).
- `clamp(minimum, preferred, maximum)` gives a value that **grows with the screen, but never below the minimum or above the maximum**. It is a favourite for headings that stay readable on any device with no media queries. In the example, the heading is `1.5rem` on a small phone, grows with the window width, and stops at `3rem`.
- The middle value **mixes `rem` and `vw`** on purpose. A size in `vw` alone depends only on the window, so it does not grow properly when a reader zooms in or chooses larger text.

## Which unit when?

| For | Use |
| --- | --- |
| Font sizes | `rem` |
| Spacing (padding, margin, gap) | `rem` (or `em` inside a component) |
| Thin borders, shadows | `px` |
| Widths of columns and containers | `%`, `fr`, or `max-width` in `rem`, `ch` or `px` |
| Full-screen sections | `vh` or `dvh` |
| Fluid headings | `clamp()` with `rem` and `vw` |
| Line height, opacity | Unitless numbers |

## Seeing it work

```css
html { font-size: 16px; }

.a { font-size: 2rem; }          /* 32px */
.b { font-size: 2em; }           /* twice the parent's font size */
.c { width: 50vw; }              /* half of the window */
.d { width: calc(100% - 40px); } /* all but 40px of the parent */
```

DevTools' **Computed** tab shows the final size in pixels for any unit you wrote, which is a good way to check your understanding.

## Common mistakes

- **Fixing font sizes in `px`,** ignoring user settings.
- **Nesting `em` values** and ending up with enormous text.
- **Mixing up `em` and `rem`.** `rem` always looks at the root. `em` looks at the current element or its parent.
- **A missing unit.** `width: 200` is invalid (except for `0`).
- **Forgetting spaces in `calc(100%-20px)`,** which is invalid. Write `calc(100% - 20px)`.
- **`100vh` on phones,** which can hide content behind the browser bars. Try `100dvh`.
- **Using `%` for height** when the parent has no set height, so it has no effect.

## Check yourself

1. With the default 16px root font size, how many pixels is `1.5rem`? And how does `clamp(1rem, 3vw, 2rem)` behave on a very wide screen?
2. A `<ul>` with `font-size: 1.5em` sits inside another `<ul>` with the same rule, in a page of 16px. How big is the inner text?
3. Why is `width: calc(100%-20px)` ignored?

## Answers

1. 24px. On a very wide screen, `3vw` is larger than the maximum, so the size stops at `2rem` (32px).
2. 36px: 16 × 1.5 is 24, and 24 × 1.5 is 36. With `rem` it would stay 24px.
3. The spaces around the minus sign are missing. Write `calc(100% - 20px)`.
