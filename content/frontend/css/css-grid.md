---
title: CSS Grid
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**CSS Grid** is a layout system for arranging items in **rows and columns at the same time**. Where Flexbox lays things out along one line, Grid lays out a whole table-like structure, which makes it the natural tool for page layouts, card galleries and dashboards.

## Think of a chessboard or a spreadsheet

A chessboard has fixed rows and columns, and each piece sits in a cell. You can say exactly what goes in row 2, column 3, and you can let one piece cover several cells. Grid gives your page the same structure: you draw the grid first, then place items on it.

## Turning it on

Like Flexbox, Grid has a **container** (the parent) and **items** (its direct children).

```html
<div class="grid">
  <div>1</div><div>2</div><div>3</div>
  <div>4</div><div>5</div><div>6</div>
</div>
```

```css
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;   /* three equal columns */
  gap: 16px;
}
```

The six boxes automatically fill the grid cell by cell, three per row, and the second row is created for you.

## Defining columns and rows

```css
.layout {
  display: grid;
  grid-template-columns: 200px 1fr 1fr;   /* one fixed column, two flexible */
  grid-template-rows: 80px auto 60px;
}
```

You write one size per column (and per row), separated by spaces.

### The `fr` unit

`fr` means a **fraction of the free space**. `1fr 2fr` normally gives the second column twice the width of the first. Fixed sizes are taken out first, and the `fr` columns share what is left.

```css
grid-template-columns: 1fr 2fr;         /* a third and two thirds */
grid-template-columns: 250px 1fr;       /* a sidebar and everything else */
```

### `repeat()` and `minmax()`

```css
grid-template-columns: repeat(4, 1fr);            /* four equal columns */
grid-template-columns: repeat(3, minmax(100px, 1fr));  /* three columns, never narrower than 100px */
```

- `repeat(count, size)` saves you writing the same size many times.
- `minmax(min, max)` gives a column a size range.

**When a column refuses to shrink.** A `1fr` column never gets smaller than its content. One long word, code block or wide image can push the whole grid off the screen. `minmax(0, 1fr)` removes that hidden minimum:

```css
grid-template-columns: 220px minmax(0, 1fr);   /* the main column may shrink */
```

### `gap`

`gap` sets the space between rows and columns (`row-gap` and `column-gap` do each separately). There is no gap on the outside edges.

## Responsive cards with no media query

This one line is worth remembering:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
```

It says: "make as many columns as fit, each at least 220px wide, and share the leftover space equally." On a wide screen you might get four columns, on a tablet two, and on a phone one, all without a single media query. `auto-fit` collapses empty tracks so the items stretch, while `auto-fill` keeps the empty ones.

## Placing items

Items fill the grid in order, but you can place any item exactly where you want it. The lines between the cells are numbered **starting at 1**.

```text
 line 1   line 2   line 3   line 4
   |  col 1  |  col 2  |  col 3  |
```

```css
.header { grid-column: 1 / 4; }        /* from line 1 to line 4: spans all three columns */
.sidebar { grid-row: 2 / 4; }          /* spans two rows */
.wide   { grid-column: span 2; }       /* take two columns, wherever it lands */
```

`1 / 4` means "start at line 1 and end at line 4", so it covers three columns.

## Naming areas: the easy way to design a page

You can draw your layout with words:

```css
.page {
  display: grid;
  grid-template-columns: 220px 1fr;
  grid-template-rows: auto 1fr auto;
  grid-template-areas:
    "header  header"
    "sidebar main"
    "footer  footer";
  min-height: 100vh;
}

header  { grid-area: header; }
aside   { grid-area: sidebar; }
main    { grid-area: main; }
footer  { grid-area: footer; }
```

You can **see** the layout in the CSS: a header across the top, a sidebar and main area in the middle, and a footer across the bottom. To change the layout for phones, you only change the text of `grid-template-areas`:

```css
@media (max-width: 700px) {
  .page {
    grid-template-columns: 1fr;
    grid-template-areas:
      "header"
      "main"
      "sidebar"
      "footer";
  }
}
```

## Aligning inside the grid

Grid uses the same alignment ideas as Flexbox, on both axes:

| Property | On | Does |
| --- | --- | --- |
| `justify-items` | Container | Aligns items horizontally inside their cells |
| `align-items` | Container | Aligns items vertically inside their cells |
| `place-items: center` | Container | Shorthand for both |
| `justify-content` / `align-content` | Container | Positions the **whole grid** inside the container, when it is smaller |
| `justify-self` / `align-self` | Item | Overrides for one item |

Centring one thing in both directions in a single line:

```css
.center { display: grid; place-items: center; min-height: 100vh; }
```

## Implicit rows and sizing

If there are more items than the rows you defined, Grid creates extra rows. You control their size with `grid-auto-rows`:

```css
.grid { grid-auto-rows: minmax(120px, auto); }   /* at least 120px, taller if content needs it */
```

`grid-auto-flow` decides **how** the automatic items are placed:

- `row` (the default) fills one row after another.
- `column` fills one column after another.
- `dense` goes back and fills holes with later items. It looks tidy in a photo gallery, but the visual order may no longer match the HTML order.

## Subgrid: lining up inside cards

The parts of neighbouring cards often do not line up, because each card is its own grid. With `subgrid`, a card **borrows the rows of its parent**:

```css
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.card {
  display: grid;
  grid-row: span 3;                /* a title, a text and a button */
  grid-template-rows: subgrid;     /* share those three rows with the other cards */
}
```

Now a long title in one card makes the title row taller in **every** card, so all the texts and buttons line up. All major browsers have supported it since 2023.

## Grid or Flexbox?

| Use **Grid** when... | Use **Flexbox** when... |
| --- | --- |
| You think in **rows and columns** together | You think in **one line** (a row or a column) |
| You design the **layout first** and put content in | The **content decides** the size |
| Page structure, galleries, dashboards, forms | Navigation bars, toolbars, button groups, centring |

They work well together: **Grid for the big picture, Flexbox for the details** inside each cell.

## Common mistakes

- **Putting `display: grid` on the wrong element.** It goes on the parent.
- **Mixing up lines and tracks.** Line numbers start at 1 and count the **edges**, so three columns have four lines.
- **Using fixed `px` columns** and breaking small screens. Use `fr`, `minmax()` and `auto-fit`.
- **Forgetting that only direct children are grid items.** A grandchild is not placed on the grid. (Make the child a grid too if you need that.)
- **Using `gap` for outer spacing.** It only goes between items. Add `padding` to the container.
- **Reordering items visually** in a way that does not match the HTML order.

## Check yourself

1. What does `grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))` do on a screen that is 650px wide with no gap?
2. How many column lines does a grid with four columns have, and how does an item cover all of them?
3. A code block makes your `1fr` column wider than the screen. What do you write instead of `1fr`?
4. When do you choose Flexbox and not Grid?

## Answers

1. Three columns fit (3 × 200 = 600, but 4 × 200 = 800 is too much). They share the remaining 50px, so each is about 217px wide.
2. Five lines. `grid-column: 1 / 5` covers all the columns, and `1 / -1` does the same without counting.
3. `minmax(0, 1fr)`, so that the column may be smaller than its content. The code block itself then needs `overflow-x: auto`.
4. When the items sit in one line and their content decides the size, such as a toolbar or a row of buttons.
