---
title: How to read and find classes
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Tailwind has thousands of classes, but you do not have to learn thousands of things. The names follow a **pattern**. When you know the pattern, you can often guess a class without looking it up.

## Think of clothes sizes

In a clothes shop, you see "T-shirt, blue, L". You understand it at once: *what* it is, and *which size or colour*. You do not learn each T-shirt by heart. Tailwind names work the same way.

## The pattern

```text
   bg - blue - 500          p - 4            text - lg
   |     |      |           |   |             |     |
 what  colour  shade      what  size         what   size
```

First comes **what** you change, and then **the value**:

| Beginning | Changes | Example |
| --- | --- | --- |
| `p-` | Padding (space inside) | `p-4` |
| `m-` | Margin (space outside) | `m-4` |
| `w-` / `h-` | Width / height | `w-64` |
| `text-` | Text size or colour | `text-lg`, `text-red-600` |
| `font-` | Font weight or family | `font-bold` |
| `bg-` | Background | `bg-yellow-100` |
| `border-` | Border | `border-2` |
| `rounded-` | Round corners | `rounded-lg` |

## The number scale: times four

The numbers for spacing look strange: `p-4` is not 4 pixels. The rule is simple: **1 step is 0.25rem, which is normally 4 pixels.** So multiply by 4:

| Class | CSS it creates |
| --- | --- |
| `p-1` | `padding: 0.25rem` |
| `p-2` | `padding: 0.5rem` |
| `p-4` | `padding: 1rem` |
| `p-6` | `padding: 1.5rem` |
| `p-8` | `padding: 2rem` |

So `p-1` is 4px, `p-2` is 8px, `p-4` is 16px, and `p-8` is 32px. The same scale works for margin, width, height, `gap` and more. Any whole number works, such as `p-13` or `w-88`.

## Sizes with letters

Some things use T-shirt sizes: `xs`, `sm`, `base`, `lg`, `xl`, `2xl`, `3xl` and so on. For example `text-sm`, `rounded-xl` and `shadow-lg`.

## Which side?

One extra letter after `p` or `m` chooses the side:

| Letter | Side | Example |
| --- | --- | --- |
| `t` | Top | `pt-4` |
| `r` | Right | `pr-4` |
| `b` | Bottom | `pb-4` |
| `l` | Left | `pl-4` |
| `x` | Left **and** right | `px-4` |
| `y` | Top **and** bottom | `py-4` |

## Prefixes: "only when..."

A word with a **colon** in front is a condition. It is called a **variant**:

```html
<a class="text-blue-600 hover:text-blue-800 md:text-lg" href="/menu">Our menu</a>
```

- `hover:text-blue-800` means "darker blue, **only when** the mouse is over it".
- `md:text-lg` means "bigger text, **only when** the screen is wide enough".

You will learn more about both in later notes.

## When there is no class for it: square brackets

A design may need exactly 350 pixels. Put the value in **square brackets**:

```html
<div class="w-[350px] bg-[#1da1f2] p-4 text-white">A special box</div>
```

| Class | CSS it creates |
| --- | --- |
| `w-[350px]` | `width: 350px` |
| `bg-[#1da1f2]` | `background-color: #1da1f2` |
| `top-[117px]` | `top: 117px` |

Spaces are not allowed inside a class, so write an underscore: `grid-cols-[1fr_2fr]`.

Use brackets rarely. If you need the same special value again and again, put it into your theme (see *Your own design with @theme*).

## A minus sign for negative values

`-mt-2` is a margin of **minus** 0.5rem at the top. The minus comes first.

## How to find a class

You know what you want in CSS, but not the Tailwind name? Do this:

1. **Guess.** Type `justify-` in your editor and look at the suggestions.
2. **Search the docs.** Open [tailwindcss.com/docs](https://tailwindcss.com/docs), press Ctrl+K (Cmd+K on a Mac), and type the **CSS name**, such as "border radius".
3. **Look at the table** at the top of the page. It shows each class and its CSS.

This is another reason to know CSS: you search with CSS words.

## Practice: read this

```html
<div class="mx-auto max-w-sm rounded-xl bg-white p-6 shadow-lg">
  <h2 class="text-xl font-bold">Cappuccino</h2>
  <p class="mt-2 text-gray-600">With fresh milk.</p>
</div>
```

A box in the middle (`mx-auto`), not too wide (`max-w-sm`), with round corners, white, with space inside and a shadow. Then a bigger, bold title, and a grey text with a little space above it. You can read the design without seeing it.

## Common mistakes

- **Thinking that `p-4` is 4 pixels.** It is 16.
- **A space in brackets:** `w-[calc(100% - 2rem)]` breaks into three words. Write `w-[calc(100%-2rem)]`. Tailwind adds the spaces for you.
- **Brackets everywhere.** Then you lose the calm design that the fixed scale gives you.
- **Learning lists by heart.** Build something, and look up what you need.

## Check yourself

1. How many pixels is `p-6`?
2. What do `mt-4` and `mx-4` do?
3. Write a class for a width of exactly 275 pixels.
4. What does the part before the colon mean in `hover:underline`?

## Answers

1. 24 pixels (6 × 4).
2. `mt-4` adds 1rem of margin at the top. `mx-4` adds 1rem on the left and on the right.
3. `w-[275px]`.
4. It is a condition: the text is underlined only when the mouse is over it.
