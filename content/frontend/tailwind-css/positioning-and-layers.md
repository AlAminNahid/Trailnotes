---
title: Positioning and layers
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Normally, things on a page stand one after another. Sometimes you want something different: a small "New" label on the corner of a card, or a menu that stays at the top while you scroll. For this you need **positioning**.

## Think of stickers on a notebook

You write in a notebook line by line. That is the normal flow. Then you put a **sticker** on the corner of the page. It does not push the text away. It lies **on top of** it. And if you put two stickers in the same place, one of them covers the other.

## The classes

| Class | CSS it creates |
| --- | --- |
| `relative` | `position: relative` |
| `absolute` | `position: absolute` |
| `fixed` | `position: fixed` |
| `sticky` | `position: sticky` |
| `top-0` | `top: 0` |
| `right-2` | `right: 0.5rem` |
| `-top-2` | `top: -0.5rem` |
| `inset-0` | `inset: 0` |
| `z-10` | `z-index: 10` |

`inset-0` means "0 on all four sides", so the element covers its parent completely.

## A label on a corner

```html
<div class="relative max-w-xs rounded-xl border border-gray-200 p-6">
  <span class="absolute -top-3 right-4 rounded-full bg-red-700 px-3 py-1 text-sm font-semibold text-white">
    New
  </span>
  <h3 class="font-semibold">Pumpkin latte</h3>
</div>
```

The two parts belong together:

1. The parent is **`relative`**. It says: "measure from **me**".
2. The label is **`absolute`** and says where it wants to be: a little above the top, and 1rem from the right.

If you forget `relative`, the label flies to a corner of the whole page. This happens to everybody once.

## A header that stays

```html
<header class="sticky top-0 z-10 border-b border-gray-200 bg-white p-4">
  <a class="font-bold" href="/">Bean &amp; Cup</a>
</header>
```

- `sticky top-0`: scroll normally, but stop at the top.
- `bg-white`: without a background, you would see the text moving behind it.
- `z-10`: stay above the other things.

If `sticky` does not work, look at the parents. One of them probably has `overflow-hidden` or `overflow-auto`.

## A button that is always there

```html
<a class="fixed right-6 bottom-6 rounded-full bg-amber-800 px-6 py-3 font-semibold text-white shadow-lg" href="/order">
  Order now
</a>
```

`fixed` sticks to the **screen** and not to the page. Use it rarely, because it always covers something.

## Text on a picture

```html
<div class="relative max-w-md overflow-hidden rounded-xl bg-gray-800">
  <img class="aspect-video w-full object-cover" src="shop.jpg" alt="Our shop in the morning" />
  <div class="absolute inset-0 bg-black/50"></div>
  <p class="absolute bottom-4 left-4 text-xl font-bold text-white">Open every day</p>
</div>
```

There are three layers. The picture is at the bottom, then comes a dark, see-through layer over everything (`inset-0`), and the text is on top. No `z-index` is needed, because **later elements lie above earlier ones**.

## `z-index` without a headache

Tailwind has `z-0`, `z-10`, `z-20` up to `z-50`. Any other number works too. A small plan for the whole site saves you trouble:

| Layer | Class |
| --- | --- |
| Normal things | no class |
| Sticky header | `z-10` |
| Menu that opens | `z-20` |
| Window over the page | Use `<dialog>`. It is always on top without any number |

If `z-50` does not help, the parent probably has its own layer (for example, because it has a transform or its own `z-index`). Then the child can never get out of it. Raise the parent.

If you want to be sure that such a problem stays **inside** a component, give the component the class `isolate`.

## When the content is too big: overflow

| Class | CSS it creates |
| --- | --- |
| `overflow-hidden` | `overflow: hidden` |
| `overflow-auto` | `overflow: auto` |
| `overflow-x-auto` | `overflow-x: auto` |

`overflow-x-auto` is perfect around a wide table: on a phone, only the table moves sideways and not the whole page.

## Common mistakes

- **`absolute` without a `relative` parent.**
- **Building the whole page with `absolute`.** Use flex and grid. `absolute` is for small extras.
- **`sticky` without `top-0`.** It has no idea where to stop.
- **A fight with bigger and bigger numbers,** such as `z-[9999]`. Look at the parent.

## Check yourself

1. Your "Sale" label appears in the corner of the page and not on the card. What did you forget?
2. Which classes make a header stay at the top?
3. What does `inset-0` do?
4. A table is too wide for a phone. What do you do?

## Answers

1. `relative` on the card.
2. `sticky top-0`, normally together with a background and `z-10`.
3. It sets top, right, bottom and left to 0, so an `absolute` element covers its parent completely.
4. Put it in a box with `overflow-x-auto`, so that only the table scrolls.
