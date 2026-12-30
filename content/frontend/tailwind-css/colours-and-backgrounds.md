---
title: Colours and backgrounds
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Choosing colours is hard. Tailwind makes it easier: it gives you a palette in which the colours already fit together.

## Think of a paint card from the shop

In a paint shop, you find cards with one colour in many steps, from very light to very dark. You do not mix paint. You point at a step. Tailwind's palette is a set of these cards.

## Colour and shade

Every colour has steps from **50** (nearly white) to **950** (nearly black):

```text
blue-50   blue-100   blue-300   blue-500   blue-700   blue-900   blue-950
very light                      the middle                       very dark
```

There are many colours, for example `red`, `orange`, `amber`, `green`, `teal`, `blue`, `purple`, `pink`, and several greys: `gray`, `slate`, `zinc`, `neutral` and `stone`. There are also `black`, `white` and `transparent`.

The same names work for everything:

```html
<p class="border border-green-600 bg-green-50 p-4 text-green-800">
  Your order is on its way.
</p>
```

- `bg-green-50` is the background,
- `text-green-800` is the text,
- `border-green-600` is the border.

This is a useful trick for messages: a **very light** background, a **dark** text, and both from the **same colour**.

## Good starting points

| For | Try |
| --- | --- |
| The page | `bg-white` or `bg-gray-50` |
| Normal text | `text-gray-900` |
| Less important text | `text-gray-600` |
| Lines and borders | `border-gray-200` |
| The main button | `bg-blue-600` with `text-white` |
| The same button on hover | `hover:bg-blue-700` |

Choose **one** main colour and **one** grey for the whole site. That is enough for most pages.

## Can everybody read it?

Light grey text on white looks modern, but many people cannot read it. Normal text needs a contrast of at least 4.5 to 1. On a white background:

- `text-gray-600` is fine.
- `text-gray-500` is just enough.
- `text-gray-400` is **too light**. Do not use it for text.

You can check the contrast in the colour picker of your browser's DevTools.

## See-through colours

Add a slash and a number of percent:

```html
<div class="bg-black/50 p-4 text-white">You can see a little of what is behind me</div>
```

`bg-black/50` is black with 50% strength. Only the background becomes see-through, and the text stays clear. This is different from `opacity-50`, which fades **everything**, the text too.

## Gradients

A gradient is a soft change from one colour to another. You need a direction, a start and an end:

```html
<div class="bg-linear-to-r from-blue-600 to-purple-600 p-8 text-white">
  Summer sale
</div>
```

- `bg-linear-to-r` means "to the **r**ight". Other directions are `-b` (bottom) and `-br` (bottom right).
- `from-` is the first colour and `to-` is the last one.
- With `via-` you can add a colour in the middle.

In older tutorials this class is called `bg-gradient-to-r`. That was version 3.

## Pictures in the background

```html
<section class="bg-gray-800 bg-[url(/coffee.jpg)] bg-cover bg-center p-16 text-white">
  <h2 class="text-3xl font-bold">Fresh every morning</h2>
</section>
```

| Class | CSS it creates |
| --- | --- |
| `bg-[url(/coffee.jpg)]` | `background-image: url(/coffee.jpg)` |
| `bg-cover` | `background-size: cover` |
| `bg-center` | `background-position: center` |
| `bg-no-repeat` | `background-repeat: no-repeat` |

The colour `bg-gray-800` is a safety net: if the picture does not load, the white text is still readable.

### Text on a picture

On a bright photo, white text disappears. Put a dark layer between them:

```html
<section class="relative bg-gray-800 bg-[url(/coffee.jpg)] bg-cover bg-center text-white">
  <div class="bg-black/60 p-16">
    <h2 class="text-3xl font-bold">Fresh every morning</h2>
  </div>
</section>
```

The inner box is black with 60% strength. The photo is still visible, and the text is easy to read.

## Common mistakes

- **Too many colours.** One main colour and one grey look more professional than five colours.
- **Text that is too light,** such as `text-gray-400` on white.
- **Forgetting the number.** `bg-blue` does not exist. Write `bg-blue-500`.
- **`opacity-50` for a see-through background.** It fades the text too. Use `bg-black/50`.

## Check yourself

1. Which is darker, `red-200` or `red-800`?
2. Write the classes for a warning box with a light yellow background and dark yellow text.
3. What is the difference between `bg-black/50` and `bg-black opacity-50`?
4. Which three kinds of classes does a gradient need?

## Answers

1. `red-800`. A higher number is darker.
2. For example, `bg-yellow-50 text-yellow-800`, perhaps with `border border-yellow-300`.
3. With `bg-black/50`, only the background is see-through. With `opacity-50`, the whole box fades, together with its text.
4. A direction (`bg-linear-to-r`), a start colour (`from-...`) and an end colour (`to-...`).
