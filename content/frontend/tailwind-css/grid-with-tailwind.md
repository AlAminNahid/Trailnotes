---
title: Grid with Tailwind
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Grid** makes rows **and** columns at the same time. Use it when things must line up in both directions, such as cards, photos or the main parts of a page.

## Think of an egg box

An egg box has fixed places in rows and columns. You do not measure anything. You put each egg in the next free place, and it is tidy. With `grid-cols-3`, you make an egg box with three places in each row.

## Columns

```html
<div class="grid grid-cols-3 gap-4">
  <div class="bg-amber-100 p-4">1</div>
  <div class="bg-amber-100 p-4">2</div>
  <div class="bg-amber-100 p-4">3</div>
  <div class="bg-amber-100 p-4">4</div>
</div>
```

Three boxes are in the first row, and number 4 starts a new one.

| Class | CSS it creates |
| --- | --- |
| `grid` | `display: grid` |
| `grid-cols-3` | `grid-template-columns: repeat(3, minmax(0, 1fr))` |
| `gap-4` | `gap: 1rem` |
| `gap-x-8` | `column-gap: 2rem` |
| `gap-y-2` | `row-gap: 0.5rem` |

All columns have the same width. Tailwind uses `minmax(0, 1fr)`, so a long word cannot make one column wider than the others.

## Bigger boxes

A child can cover more than one place:

```html
<div class="grid grid-cols-3 gap-4">
  <div class="col-span-2 bg-amber-200 p-4">I need two places</div>
  <div class="bg-amber-100 p-4">One</div>
  <div class="col-span-full bg-amber-200 p-4">I take the whole row</div>
</div>
```

| Class | CSS it creates |
| --- | --- |
| `col-span-2` | `grid-column: span 2 / span 2` |
| `col-span-full` | `grid-column: 1 / -1` |
| `row-span-2` | `grid-row: span 2 / span 2` |

## A page with a sidebar

The columns do not have to be equal. Write the sizes in square brackets, with an underscore for each space:

```html
<div class="grid grid-cols-[14rem_minmax(0,1fr)] gap-8">
  <aside class="bg-gray-100 p-4">Menu</aside>
  <main class="p-4">Content</main>
</div>
```

The first column is always 14rem wide, and the second one takes the rest.

## Cards that arrange themselves

This is the most useful line in this note:

```html
<ul class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-6">
  <li class="rounded-xl border border-gray-200 p-6">Espresso</li>
  <li class="rounded-xl border border-gray-200 p-6">Latte</li>
  <li class="rounded-xl border border-gray-200 p-6">Mocha</li>
</ul>
```

In words: "Make as many columns as fit. Each one is at least 14rem wide. Share the rest." On a phone you see one column, on a big screen three. You do not need to say anything about screen sizes.

It is long, so nobody types it from memory. Copy it when you need it.

## Everything in the middle

```html
<div class="grid min-h-48 place-items-center bg-gray-100">
  <p>In the middle</p>
</div>
```

`grid place-items-center` is the shortest way to put **one** thing in the middle.

## Flex or grid?

| Question | Use |
| --- | --- |
| Are the things in **one line**? (menu, buttons, icon and text) | `flex` |
| Must they line up in **rows and columns**? (cards, photos) | `grid` |
| Does the **content** decide the width? | `flex` |
| Do **you** decide the columns? | `grid` |

You will use both on nearly every page: grid for the big parts, and flex inside them.

## Common mistakes

- **`grid-cols-3` without `grid`.** Nothing happens.
- **`grid-cols-4` on a phone.** Four tiny columns are unreadable. In *Responsive design* you will learn to start with one.
- **Spaces in the brackets.** `grid-cols-[1fr 2fr]` does not work. Write `grid-cols-[1fr_2fr]`.
- **Margins on the cards.** Use `gap` on the parent.

## Check yourself

1. Which classes make a grid with two equal columns and 1.5rem of space?
2. One card should cover the whole row. Which class does it need?
3. Write the columns for a sidebar of 16rem and a main part that takes the rest.
4. A row of three buttons: flex or grid?

## Answers

1. `grid grid-cols-2 gap-6`.
2. `col-span-full`.
3. `grid-cols-[16rem_minmax(0,1fr)]`. `grid-cols-[16rem_1fr]` works too, but a very wide content could make the column too big.
4. Flex. They are in one line, and each button is as wide as its text.
