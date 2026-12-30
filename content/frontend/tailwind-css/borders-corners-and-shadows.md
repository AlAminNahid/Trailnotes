---
title: Borders, corners and shadows
reviewed: 2026-12-30
reviewEveryMonths: 12
---

These small details make a box look finished. They say "this is a card", "this can be clicked" or "this floats above the page".

## Think of a photo on a table

A photo lies on a table. You can draw a **line** around it, cut its **corners** round, or lift it a little so that it throws a **shadow**. The photo is the same, but each step makes it stand out more. You rarely need all three at once.

## Borders

| Class | CSS it creates |
| --- | --- |
| `border` | `border-width: 1px` |
| `border-2` | `border-width: 2px` |
| `border-b` | `border-bottom-width: 1px` |
| `border-dashed` | `border-style: dashed` |

Add a colour: `border border-gray-300`. If you forget the colour, the border has the colour of the **text**, which is often too dark.

**Lines between things** in a list are so common that there is a special class for the parent:

```html
<ul class="divide-y divide-gray-200 rounded-lg border border-gray-200">
  <li class="p-4">Espresso</li>
  <li class="p-4">Cappuccino</li>
  <li class="p-4">Tea</li>
</ul>
```

`divide-y` draws a line **between** the items, but not above the first or below the last.

## Round corners

| Class | CSS it creates |
| --- | --- |
| `rounded-sm` | `border-radius: 0.25rem` |
| `rounded-md` | `border-radius: 0.375rem` |
| `rounded-lg` | `border-radius: 0.5rem` |
| `rounded-xl` | `border-radius: 0.75rem` |
| `rounded-2xl` | `border-radius: 1rem` |

`rounded-full` makes a circle from a square, and a pill from a longer box. For only some corners, write `rounded-t-lg` (top) or `rounded-l-lg` (left).

If a picture sticks out over the round corners of its card, add `overflow-hidden` to the card.

## Shadows

The shadows go from `shadow-xs` over `shadow-sm`, `shadow-md` and `shadow-lg` to `shadow-2xl`. A bigger shadow means "higher above the page":

| Thing | Shadow |
| --- | --- |
| A card | `shadow-sm` |
| A menu that opens | `shadow-lg` |
| A window over the page | `shadow-2xl` |

A nice effect is a card that rises when the mouse is over it: `shadow-sm hover:shadow-lg`.

## Ring and outline

Both draw a line **around** the box, and neither takes up any space. So the page does not move when they appear.

- **`ring-2 ring-blue-500`** is a line made with a shadow. It is good for decoration, for example around a selected picture.
- **`outline-2 outline-offset-2 outline-blue-600`** is a real outline. Use it for keyboard **focus**, because it also works in the high contrast mode of Windows.

```html
<button
  class="rounded-lg bg-blue-600 px-4 py-2 text-white
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
>
  Order now
</button>
```

People who use the keyboard now see where they are. Never remove this line without giving them something just as clear.

## A complete example

```html
<article class="max-w-xs overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
  <img class="aspect-video w-full object-cover" src="latte.jpg" alt="A latte with a leaf in the foam" />
  <div class="p-4">
    <h3 class="font-semibold text-gray-900">Latte</h3>
    <p class="mt-1 text-sm text-gray-600">Espresso with a lot of warm milk.</p>
  </div>
</article>
```

`overflow-hidden` cuts the picture at the round corners. `aspect-video` gives it the shape 16 to 9, and `object-cover` fills this shape without stretching the photo.

## Round corners inside round corners

If a rounded box sits inside another rounded box, the inner corners should be a little **smaller**. For example, the card has `rounded-xl p-2` and the picture inside has `rounded-md`. With the same size on both, it looks slightly wrong, even if people cannot say why.

## Common mistakes

- **A border without a colour.** It becomes as dark as the text.
- **Border, big shadow and strong colour together.** One or two of them are enough.
- **`outline-none` without a replacement.** Keyboard users get lost.
- **Adding a border only on hover.** The border takes up space, so everything moves by one pixel. Use `ring`, or start with `border border-transparent`.

## Check yourself

1. You want thin grey lines between the items of a list. Which classes do you give the `<ul>`?
2. A photo has square corners, although its card is `rounded-xl`. What is missing?
3. Why is `outline` better than `ring` for keyboard focus?
4. Which class makes a square picture round?

## Answers

1. `divide-y divide-gray-200`.
2. `overflow-hidden` on the card.
3. It stays visible in Windows high contrast mode, where shadows (and a ring is a shadow) are not shown.
4. `rounded-full`.
