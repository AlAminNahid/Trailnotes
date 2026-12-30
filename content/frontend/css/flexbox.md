---
title: Flexbox
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Flexbox** (the Flexible Box Layout) is a layout system for arranging items **in a single row or a single column**, with powerful control over spacing, alignment and sizing. It solves the problems that used to be painful: centring things, putting items side by side, and making them share space evenly.

## Think of passengers on a bench

Imagine a bench (the **container**) and people sitting on it (the **items**). You can decide whether they sit packed to the left, spread evenly along the bench, or centred. You can decide whether they all have equal-sized seats, or whether one person takes up all the spare room. And if the bench is too short, some of them can move to a second bench below. Flexbox gives you these decisions as CSS properties.

## Turning it on

Flexbox has two roles: the **container** (the parent) and the **items** (its direct children). You switch it on with one line on the parent:

```html
<div class="row">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</div>
```

```css
.row {
  display: flex;
}
```

The three boxes now sit **side by side in a row** (block elements normally stack). Only the **direct children** become flex items.

## The two axes

This is the most important idea in Flexbox. Items are laid out along a **main axis**, and the perpendicular line is the **cross axis**.

```text
flex-direction: row (default)        flex-direction: column

  main axis  ---->                     cross axis  ---->
  +---+---+---+                          main axis
  | 1 | 2 | 3 |  cross axis               |
  +---+---+---+       |                   v
                      v                  +---+
                                         | 1 |
                                         | 2 |
                                         | 3 |
                                         +---+
```

- With `flex-direction: row`, the main axis runs **left to right**.
- With `flex-direction: column`, the main axis runs **top to bottom**, and the axes swap.

## Properties on the container

### `flex-direction`

```css
.row {
  flex-direction: row;
} /* default */
.row {
  flex-direction: row-reverse;
}
.row {
  flex-direction: column;
}
.row {
  flex-direction: column-reverse;
}
```

### `justify-content`: along the **main** axis

```css
.row {
  justify-content: flex-start;
} /* default: packed at the start */
.row {
  justify-content: center;
} /* packed in the middle */
.row {
  justify-content: flex-end;
} /* packed at the end */
.row {
  justify-content: space-between;
} /* first and last at the edges, equal gaps between */
.row {
  justify-content: space-around;
} /* equal space around each item */
.row {
  justify-content: space-evenly;
} /* exactly equal gaps everywhere */
```

### `align-items`: along the **cross** axis

```css
.row {
  align-items: stretch;
} /* default: items grow to fill the cross axis */
.row {
  align-items: flex-start;
}
.row {
  align-items: center;
} /* centred on the cross axis */
.row {
  align-items: flex-end;
}
.row {
  align-items: baseline;
} /* line up the text baselines */
```

A way to remember: **`justify-` is for the main axis, and `align-` is for the cross axis.** In a column, they swap their visual directions.

### The famous one: centre anything

```css
.center {
  display: flex;
  justify-content: center; /* horizontal centre in a row */
  align-items: center; /* vertical centre in a row */
  min-height: 100vh;
}
```

Whatever is inside is centred in both directions.

### `gap`

Space between items, without margins:

```css
.row {
  display: flex;
  gap: 16px;
}
```

### `flex-wrap`

By default, all items squeeze onto **one line**, even if they get tiny. To let them move onto new lines:

```css
.row {
  flex-wrap: wrap;
}
```

With wrapping, `align-content` controls how the multiple lines are spaced.

## Properties on the items

### `flex-grow`, `flex-shrink`, `flex-basis`

These decide how items share space.

- `flex-basis` is the starting size (like a width along the main axis).
- `flex-grow` says how much of the **leftover space** this item should take (0 means none).
- `flex-shrink` says how much it may **shrink** if there is not enough space (1 is the default).

They are usually written together as `flex`:

```css
.item {
  flex: 1;
} /* grow equally to share the free space */
.wide {
  flex: 2;
} /* takes twice as much of the free space as flex: 1 */
.fixed {
  flex: 0 0 200px;
} /* do not grow, do not shrink, start at 200px */
```

Example: a sidebar with a main area.

```html
<div class="layout">
  <aside>Sidebar</aside>
  <main>Main content</main>
</div>
```

```css
.layout {
  display: flex;
  gap: 20px;
}
aside {
  flex: 0 0 240px;
} /* always 240px wide */
main {
  flex: 1;
} /* takes everything that is left */
```

### `align-self`

Overrides `align-items` for one item:

```css
.special {
  align-self: flex-end;
}
```

### `order`

Changes the visual order without changing the HTML. Use with care, because keyboard and screen reader users follow the HTML order, and a mismatch is confusing.

## A navigation bar

```html
<nav class="nav">
  <a class="logo" href="/">Trailnotes</a>
  <a href="/docs">Docs</a>
  <a href="/blog">Blog</a>
  <a class="login" href="/login">Log in</a>
</nav>
```

```css
.nav {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
}
.login {
  margin-left: auto;
} /* an auto margin pushes this item to the far end */
```

`margin-left: auto` on one item takes all the free space on its left, which pushes it (and any after it) to the end. It is a neat trick.

## A wrapping card layout

```css
.cards {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
.card {
  flex: 1 1 250px;
} /* start at 250px, grow to fill, shrink if needed */
```

Cards sit side by side while there is room, and wrap onto a new line when the screen is narrower than that, with no media query needed.

## Flexbox is one-dimensional

Flexbox arranges items along **one axis** at a time (a row or a column). It can wrap onto more lines, but each line is independent, so columns do not line up from one row to the next. For layouts that need **rows and columns together**, use _CSS Grid_ (the next note). A good rule of thumb:

- **Flexbox:** arranging items in a line (navigation bars, button groups, centring, small components).
- **Grid:** laying out the whole page or any two-dimensional structure.

You will often use both: Grid for the page, and Flexbox inside each part.

## Common mistakes

- **Putting `display: flex` on the wrong element.** It goes on the **parent** of the items you want to arrange.
- **Confusing `justify-content` and `align-items`,** especially after changing `flex-direction`.
- **Expecting `align-items` to work without height.** In a row, vertical alignment only shows if the container is taller than its items.
- **Long words or wide content overflowing** a flex item. Add `min-width: 0` to the item, so it can shrink below its content size.
- **Using `width` and `flex: 1` together** and not knowing which wins. Use `flex-basis` or `flex`, and keep it simple.
- **Using `order`** in a way that disagrees with the HTML order.
- **Forgetting `flex-wrap`,** so items shrink into something unreadable on small screens.

## Check yourself

1. You want a logo on the left and three links on the right of a header, all vertically centred. Which properties would you put on the header?
2. You change `flex-direction` to `column`. Which property now centres the items horizontally?
3. A long file name pushes a flex item out of its container. Which one line often fixes it?

## Answers

1. `display: flex` and `align-items: center`. Then put the three links in one group and use `justify-content: space-between` on the header, or put `margin-left: auto` on the first link.
2. `align-items: center`. In a column the main axis runs down, so the cross axis runs from left to right.
3. `min-width: 0` on the item, so it may become smaller than its content. Add `overflow-wrap: anywhere`, so the long word can break.
