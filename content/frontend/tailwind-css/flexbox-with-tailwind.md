---
title: Flexbox with Tailwind
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Flexbox** puts things in a row or in a column and shares the space between them. You already know it from the CSS notes. Here you learn the short Tailwind names.

## Think of books on a shelf

You put books on a shelf. You can push them all to the left, put them in the middle or spread them out. You can line them up at the bottom or in the middle. If the shelf is full, some books move to the next shelf. Flexbox makes the same decisions.

## The basic classes

They all go on the **parent**, the shelf:

| Class | CSS it creates |
| --- | --- |
| `flex` | `display: flex` |
| `flex-col` | `flex-direction: column` |
| `flex-wrap` | `flex-wrap: wrap` |
| `items-center` | `align-items: center` |
| `items-start` | `align-items: flex-start` |
| `justify-center` | `justify-content: center` |
| `justify-between` | `justify-content: space-between` |
| `gap-4` | `gap: 1rem` |

Two words to remember:

- **`justify-`** works **along** the row.
- **`items-`** works **across** the row, up and down.

With `flex-col` the direction turns, so the two swap.

## Four layouts that you will use every day

**1. An icon next to a text**

```html
<p class="flex items-center gap-2">
  <span class="size-3 rounded-full bg-green-600"></span>
  Open now
</p>
```

**2. Something left, something right**

```html
<header class="flex items-center justify-between p-4">
  <a class="text-lg font-bold" href="/">Bean &amp; Cup</a>
  <a class="rounded-lg bg-amber-800 px-4 py-2 text-white" href="/order">Order</a>
</header>
```

**3. Exactly in the middle of the screen**

```html
<div class="flex min-h-dvh items-center justify-center">
  <p>I am in the middle.</p>
</div>
```

**4. Things below each other with equal space**

```html
<div class="flex flex-col gap-4">
  <p>First</p>
  <p>Second</p>
  <p>Third</p>
</div>
```

## Classes for the children

Sometimes one book should be wider than the others. These classes go on the **child**:

| Class | CSS it creates |
| --- | --- |
| `flex-1` | `flex: 1` |
| `shrink-0` | `flex-shrink: 0` |
| `grow` | `flex-grow: 1` |
| `self-start` | `align-self: flex-start` |
| `ml-auto` | `margin-left: auto` |

- **`flex-1`:** "take all the space that is left".
- **`shrink-0`:** "never make me smaller". Good for pictures and icons.
- **`ml-auto`:** pushes this child, and everything after it, to the right.

## A real example: one line of an order

```html
<div class="flex items-center gap-4 rounded-lg border border-gray-200 p-4">
  <img class="size-16 shrink-0 rounded-md bg-gray-200 object-cover" src="latte.jpg" alt="" />
  <div class="min-w-0 flex-1">
    <h3 class="truncate font-semibold">Large latte with oat milk and vanilla</h3>
    <p class="text-sm text-gray-600">2 cups</p>
  </div>
  <p class="font-semibold">€9.00</p>
</div>
```

Go through it slowly:

1. The parent is a row, and everything is centred up and down.
2. The picture keeps its size (`shrink-0`).
3. The text takes the rest (`flex-1`).
4. The price sits at the end, because the text has pushed it there.
5. A long name ends with three dots (`truncate`).

### Why is there a `min-w-0`?

This is a famous trap. A flex child does not want to be smaller than its content. A long name would push the price out of the box. **`min-w-0`** says: "you may become smaller". Then `truncate` works.

If a text sticks out of a flex row, try `min-w-0` first.

## When the row gets too full

On a small screen, five tags do not fit into one row. `flex-wrap` lets them continue on the next line:

```html
<ul class="flex flex-wrap gap-2 text-sm">
  <li class="rounded-full bg-gray-200 px-3 py-1">Coffee</li>
  <li class="rounded-full bg-gray-200 px-3 py-1">Tea</li>
  <li class="rounded-full bg-gray-200 px-3 py-1">Cakes</li>
  <li class="rounded-full bg-gray-200 px-3 py-1">Sandwiches</li>
</ul>
```

## Common mistakes

- **`items-center` or `gap-4` without `flex`.** Alone they do nothing. Always start with `flex`.
- **The classes are on the child.** `justify-between` belongs to the parent.
- **`items-center` seems to do nothing.** If the parent is only as tall as its content, there is no free space up and down.
- **A picture gets squashed.** Give it `shrink-0`.

## Check yourself

1. Which classes put a logo on the left and a button on the right, both at the same height?
2. You write `<div class="items-center gap-4">`, but nothing happens. What is missing?
3. Which class says "take all the space that is left"?
4. A long name pushes the price out of the card. Which class do you add to the text box?

## Answers

1. `flex items-center justify-between` on the parent.
2. `flex`.
3. `flex-1`.
4. `min-w-0`, together with `truncate` on the text.
