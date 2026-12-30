---
title: Spacing and sizing
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Good spacing makes the difference between a messy page and a calm one. You will use these classes more than any others.

## Think of a ruler with fixed marks

Imagine a ruler that has only a few marks: 4, 8, 12, 16, 24, 32. You can only draw lines at these marks. Your drawing automatically looks tidy, because the same distances come back again and again. Tailwind's spacing scale is this ruler.

## Padding and margin

You know them from the box model: **padding** is inside the border, **margin** is outside.

| Class | CSS it creates |
| --- | --- |
| `p-4` | `padding: 1rem` |
| `px-4` | `padding-inline: 1rem` |
| `pt-4` | `padding-top: 1rem` |
| `m-4` | `margin: 1rem` |
| `my-4` | `margin-block: 1rem` |
| `mb-4` | `margin-bottom: 1rem` |
| `mx-auto` | `margin-inline: auto` |
| `-mt-4` | `margin-top: -1rem` |

`mx-auto` puts a box in the middle. The box must have a width or a maximum width.

You can combine a general class with a special one:

```html
<div class="p-4 pb-8">More space at the bottom</div>
```

Here `pb-8` wins at the bottom, and the other sides keep `p-4`.

## Space between things: `gap`

If you have several things next to each other or below each other, do not give each one a margin. Let the **parent** make the space:

```html
<div class="flex gap-4">
  <button class="rounded bg-gray-200 px-4 py-2">Small</button>
  <button class="rounded bg-gray-200 px-4 py-2">Medium</button>
  <button class="rounded bg-gray-200 px-4 py-2">Large</button>
</div>
```

`gap-4` puts 1rem between the buttons, and nothing before the first or after the last. It works with `flex` and `grid`.

You will also see `space-y-4` in older code. It adds a margin to the children. `gap` is easier to understand, so use it when you can.

## Width

| Class | CSS it creates |
| --- | --- |
| `w-64` | `width: 16rem` |
| `w-full` | `width: 100%` |
| `w-1/2` | `width: 50%` |
| `w-fit` | `width: fit-content` |
| `max-w-md` | `max-width: 28rem` |
| `max-w-prose` | `max-width: 65ch` |
| `min-w-0` | `min-width: 0` |

The two most useful together are `w-full max-w-md`: "as wide as possible, but not wider than 28rem". The box is full width on a phone and stays small on a big screen.

`max-w-prose` is made for long texts. It keeps the lines comfortable to read.

## Height

| Class | CSS it creates |
| --- | --- |
| `h-12` | `height: 3rem` |
| `h-full` | `height: 100%` |
| `min-h-48` | `min-height: 12rem` |
| `min-h-dvh` | `min-height: 100dvh` |

Prefer `min-h-` to `h-`. A fixed height cuts off the content when a text gets longer. `min-h-dvh` means "at least as tall as the screen".

## Width and height together: `size`

For squares and circles, one class is enough:

```html
<img class="size-16 rounded-full object-cover" src="mina.jpg" alt="Mina" />
```

`size-16` is the same as `w-16 h-16`, so 64 by 64 pixels.

## How much space should I use?

If you do not know where to start, try these:

| Where | Try |
| --- | --- |
| Inside a button | `px-4 py-2` |
| Inside a card | `p-6` |
| Between a title and its text | `mt-2` |
| Between cards | `gap-6` |
| Between big parts of the page | `py-16` |

One rule makes nearly every page better: **things that belong together are close, and different things are far apart.**

## A complete example

```html
<div class="mx-auto w-full max-w-md bg-white p-6">
  <h2 class="text-xl font-bold">Opening hours</h2>
  <p class="mt-2">We are open every day from 8 to 18.</p>
  <button class="mt-6 rounded bg-blue-600 px-4 py-2 text-white">Show the map</button>
</div>
```

The title and the text are close (`mt-2`), because they belong together. The button is further away (`mt-6`), because it is something new.

## Common mistakes

- **`mx-auto` without a width.** A block is already full width, so there is nothing to centre. Add `max-w-md`.
- **Margins on every child** where one `gap` on the parent is enough.
- **A fixed height for text boxes.** Use `min-h-`.
- **Too little space.** Beginners nearly always use too little. If it looks crowded, take the next bigger number.

## Check yourself

1. A box must be full width on a phone, but never wider than 28rem, and in the middle. Which classes do you need?
2. What is the short way to write `w-10 h-10`?
3. Five links stand in a row. What is better: `mr-4` on each link, or `gap-4` on the parent? Why?
4. What does `p-6 pt-2` do?

## Answers

1. `mx-auto w-full max-w-md`.
2. `size-10`.
3. `gap-4` on the parent. The last link gets no extra space, and you write it only once.
4. 1.5rem of padding on the left, right and bottom, but only 0.5rem at the top.
