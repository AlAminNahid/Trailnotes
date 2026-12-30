---
title: Text and fonts
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Most of a website is text. A few classes decide whether people enjoy reading it or give up.

## Think of a newspaper

In a newspaper, you see at once what is important. The headline is big and heavy, the small introduction is a little lighter, and the article is in a calm, normal size. You do not need to read a word to understand the order. Your page should work like this.

## Text size

| Class | CSS it creates |
| --- | --- |
| `text-xs` | `font-size: 0.75rem` |
| `text-sm` | `font-size: 0.875rem` |
| `text-base` | `font-size: 1rem` |
| `text-lg` | `font-size: 1.125rem` |
| `text-xl` | `font-size: 1.25rem` |
| `text-2xl` | `font-size: 1.5rem` |
| `text-4xl` | `font-size: 2.25rem` |

The sizes go up to `text-9xl`. Each one also sets a line height that fits, so you often do not need to think about it.

For normal text use `text-base` or bigger. `text-xs` is only for tiny labels.

## Weight

`font-normal` is 400, `font-medium` is 500, `font-semibold` is 600 and `font-bold` is 700.

Here is a trick of designers: to make something important, you do not always need a bigger size. Often **`font-semibold` or a darker colour** is enough.

## Line height and letter spacing

| Class | CSS it creates |
| --- | --- |
| `leading-7` | `line-height: 1.75rem` |
| `leading-tight` | `line-height: 1.25` |
| `leading-relaxed` | `line-height: 1.625` |
| `tracking-tight` | `letter-spacing: -0.025em` |
| `tracking-wide` | `letter-spacing: 0.025em` |

- **Long text** needs air: `leading-relaxed`.
- **Big headings** need less: `leading-tight`, often with `tracking-tight`.

You can also write the size and the line height together: `text-base/7`.

(Why "leading"? In old printing, workers put thin strips of the metal **lead** between the lines.)

## Alignment, case and lines

| Class | CSS it creates |
| --- | --- |
| `text-center` | `text-align: center` |
| `uppercase` | `text-transform: uppercase` |
| `italic` | `font-style: italic` |
| `underline` | `text-decoration-line: underline` |
| `line-through` | `text-decoration-line: line-through` |

Centre only short texts, such as a title. Long centred texts are tiring to read.

## When the text is too long

**One line, then three dots:**

```html
<p class="w-48 truncate">Large cappuccino with extra milk and sugar</p>
```

**A fixed number of lines, then three dots:**

```html
<p class="line-clamp-2 w-48">
  Our coffee comes from small farms. We roast it every morning in our own shop.
</p>
```

**A very long word,** such as a web address, can stick out of its box. `wrap-break-word` lets it break.

**A nicer heading:** `text-balance` makes the lines of a heading about equally long, so no single word is left alone on the last line.

## Fonts

Tailwind has three font families ready: `font-sans` (the normal one), `font-serif` and `font-mono` (for code). They use fonts that are already on the device, so they load at once.

To use your own font, tell Tailwind about it in `style.css`:

```css
@import "tailwindcss";

@font-face {
  font-family: "Nice Font";
  src: url("/nice-font.woff2") format("woff2");
  font-display: swap;
}

@theme {
  --font-title: "Nice Font", sans-serif;
}
```

Now the class `font-title` exists. The name after `--font-` becomes the name of the class. You will learn more in *Your own design with @theme*.

## A complete example

```html
<article class="mx-auto max-w-prose p-6">
  <p class="text-sm font-semibold tracking-wide text-blue-700 uppercase">Our story</p>
  <h1 class="mt-2 text-4xl font-bold tracking-tight text-balance text-gray-900">
    From a small farm to your cup
  </h1>
  <p class="mt-4 text-lg text-gray-600">How two friends started a coffee shop.</p>
  <p class="mt-6 leading-relaxed text-gray-800">
    It began with one old machine and a lot of milk. Today we make three hundred
    cups a day, and we still know most of our guests by name.
  </p>
</article>
```

Four texts, and each has its own role: a small label, a big title, a lighter introduction and calm, normal text.

## Long texts from another place

Sometimes the HTML comes from somewhere else, such as a blog system, and you cannot add classes to each paragraph. The official plugin `@tailwindcss/typography` helps. You add **one** class, `prose`, to the parent, and all headings, lists and paragraphs inside look good.

## Common mistakes

- **Choosing the heading element by its size.** Take `<h2>` for its meaning and `text-xl` for its look.
- **Everything is big and bold.** Then nothing is important.
- **Lines that are too long.** Add `max-w-prose` to long texts.
- **`truncate` without a limited width.** The text has no reason to be cut.

## Check yourself

1. Which classes make a big, bold heading with little space between its lines?
2. A product name must stay on one line and end with three dots. Which class do you use?
3. Which class keeps the lines of a blog post at a good length?
4. How can you make a word important without making it bigger?

## Answers

1. For example, `text-4xl font-bold leading-tight`.
2. `truncate`, in a box with a limited width.
3. `max-w-prose`.
4. Make it heavier (`font-semibold`) or darker (`text-gray-900` when the rest is `text-gray-600`).
