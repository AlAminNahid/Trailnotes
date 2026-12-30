---
title: "Your own design with @theme"
reviewed: 2026-12-30
reviewEveryMonths: 6
---

So far, you have used Tailwind's own colours and sizes. But a real brand has **its own** green and its own font. With `@theme`, you add them to Tailwind, and they become normal classes.

## Think of a paint shop that mixes your colour

You use the same green for your house, your door and your fence. You do not explain the green to the painter each time. The shop mixes it once and writes a name on the tin: "Mina's green". From now on, you only say the name.

## Your first own colour

Write this in `style.css`:

```css
@import "tailwindcss";

@theme {
  --color-brand: #92400e;
}
```

That is all. Now all of these classes exist:

```html
<button class="rounded-lg bg-brand px-4 py-2 text-white">Order</button>
<p class="text-brand">Fresh every morning</p>
<div class="border-2 border-brand p-4">Our special offer</div>
```

If the brand gets a new colour, you change **one line**.

## The beginning of the name decides

The name must start with a certain word. This tells Tailwind which classes to make:

| You write | You get |
| --- | --- |
| `--color-brand` | `bg-brand`, `text-brand`, `border-brand` and so on |
| `--font-title` | `font-title` |
| `--text-huge` | `text-huge` |
| `--radius-card` | `rounded-card` |
| `--shadow-card` | `shadow-card` |
| `--breakpoint-3xl` | `3xl:flex` and so on |
| `--container-page` | `max-w-page` |
| `--animate-slide-up` | `animate-slide-up` |

Here is a small design for our coffee shop:

```css
@import "tailwindcss";

@theme {
  --color-brand: #92400e;
  --color-brand-strong: #78350f;
  --color-brand-soft: #fef3c7;

  --font-title: Georgia, serif;
  --radius-card: 1.25rem;
  --container-page: 72rem;
}
```

```html
<article class="mx-auto max-w-page rounded-card bg-brand-soft p-8">
  <h2 class="font-title text-2xl text-brand-strong">Our beans</h2>
</article>
```

## Name the job, not the colour

`--color-brown` is a bad name. What happens when the brand becomes green? Then `bg-brown` is green, and everybody is confused.

`brand`, `brand-strong` and `brand-soft` say what the colour is **for**. They stay true.

## Change or remove Tailwind's own values

If you use a name that already exists, you **replace** it. This makes the corners of every `rounded-lg` bigger:

```css
@theme {
  --radius-lg: 1rem;
}
```

You can also remove a whole group. After this, only **your** colours exist:

```css
@theme {
  --color-*: initial;
  --color-white: #ffffff;
  --color-ink: #1c1917;
  --color-brand: #92400e;
}
```

This is good for bigger teams, because nobody can use a colour that does not belong to the design. For a small project, leave Tailwind's colours in.

## `@theme` or `:root`?

Both can hold CSS variables. The difference is simple:

- **`@theme`** makes classes.
- **`:root`** does not. Use it for values that need no class.

You can also use the values of your theme in normal CSS, because they are real CSS variables: `color: var(--color-brand)`.

## One name for light and dark

In *Dark mode*, you wrote `bg-white dark:bg-gray-900` again and again. With the CSS function `light-dark()`, **one name knows both colours**:

```css
@import "tailwindcss";

@theme {
  --color-page: light-dark(#ffffff, #0c0a09);
  --color-card: light-dark(#f5f5f4, #1c1917);
  --color-ink: light-dark(#1c1917, #f5f5f4);
  --color-ink-soft: light-dark(#57534e, #a8a29e);
  --color-line: light-dark(#d6d3d1, #44403c);
  --color-brand: light-dark(#92400e, #fbbf24);
  --color-on-brand: light-dark(#ffffff, #1c1917);
}
```

The first colour is for light and the second for dark. Put `scheme-light-dark` on the `<html>` element, so the browser knows that both are allowed:

```html
<html lang="en" class="scheme-light-dark">
  <body class="bg-page text-ink">
    <div class="rounded-xl border border-line bg-card p-6">
      <h2 class="font-bold">Good evening</h2>
      <p class="mt-1 text-ink-soft">We are open until 18:00.</p>
      <button class="mt-4 rounded-lg bg-brand px-4 py-2 text-on-brand">Order</button>
    </div>
  </body>
</html>
```

There is not a single `dark:` in this HTML, and still it works in both modes.

`on-brand` is the colour for text **on top of** the brand colour. In dark mode the button is light yellow, so its text must be dark.

## How much should I put into the theme?

Start small: one brand colour in two or three steps, perhaps a font and a radius. Add something only when you have used the same special value **three times**.

## Common mistakes

- **The wrong beginning.** `--brand-color` makes no classes. It must be `--color-brand`.
- **`@theme` inside another rule.** It must stand alone in the file, not inside `.box { }` or a media query.
- **Looking for `tailwind.config.js`.** In version 4, everything is in the CSS file.
- **Fifty own values on the first day.** Tailwind's scale is good. Use it.

## Check yourself

1. You write `--color-leaf: #166534` in `@theme`. Name two classes that you can use now.
2. You write `--leaf-color: #166534`, but `bg-leaf` does not work. Why?
3. Why is `brand` a better name than `brown`?
4. What is the advantage of `light-dark()` in the theme?

## Answers

1. For example, `bg-leaf` and `text-leaf`.
2. The name must begin with `--color-`.
3. It names the job. It is still right when the colour changes.
4. One class such as `bg-card` works in light and dark mode. You do not need a second class with `dark:`.
