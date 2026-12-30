---
title: Shadows, filters and shapes
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Colours and spacing make a page tidy. **Shadows, filters and shapes** give it depth and character: a card that seems to float, a photo in soft grey, a slanted edge under a banner. They are easy to use and just as easy to overuse.

## Think of a photographer's studio

A photographer places a lamp, and objects throw a **shadow** that shows how far they are from the wall. They put a coloured or soft **filter** in front of the lens. In the end they cut the print into the **shape** they want. CSS has one tool for each of these jobs.

## `box-shadow`

```css
.card { box-shadow: 0 4px 12px 0 rgb(0 0 0 / 15%); }
```

| Part | Here | Meaning |
| --- | --- | --- |
| 1st length | `0` | Move right (negative: left) |
| 2nd length | `4px` | Move down (negative: up) |
| 3rd length | `12px` | **Blur**: larger is softer |
| 4th length | `0` | **Spread**: larger makes the shadow bigger |
| Colour | `rgb(0 0 0 / 15%)` | Usually black with a low alpha |

Only the first two lengths are required. A shadow takes up **no space**, so it never moves other elements.

### Shadows show height

Think of a sheet of paper above a table. Close to the table, its shadow is small and sharp. Higher up, the shadow is larger, softer and further away. Use this to show what is "on top":

```css
:root {
  --shadow-low: 0 1px 3px rgb(0 0 0 / 20%);         /* a card */
  --shadow-middle: 0 6px 16px rgb(0 0 0 / 18%);     /* a menu */
  --shadow-high: 0 20px 40px rgb(0 0 0 / 25%);      /* a dialog */
}
```

Two shadows together look more natural than one, because real light also has a sharp part and a soft part. Separate them with a comma:

```css
.card { box-shadow: 0 1px 2px rgb(0 0 0 / 15%), 0 8px 24px rgb(0 0 0 / 10%); }
```

### Other uses

```css
.pressed { box-shadow: inset 0 2px 4px rgb(0 0 0 / 30%); }   /* a shadow inside the box */
.ring    { box-shadow: 0 0 0 3px royalblue; }                /* no blur, only spread: a ring */
```

A ring made with `box-shadow` is not visible in Windows high contrast mode. For keyboard focus, use `outline`.

## `text-shadow`

```css
.hero h1 { text-shadow: 0 2px 8px rgb(0 0 0 / 60%); }
```

It has no spread and no `inset`. Its best use is to keep white text readable on a photo, together with a dark layer.

## Filters

`filter` changes how an element is drawn, like a filter in a photo app:

```css
.old-photo   { filter: grayscale(1); }
.soft        { filter: blur(4px); }
.bright      { filter: brightness(1.2) contrast(1.1); }
```

| Function | Effect | "No change" value |
| --- | --- | --- |
| `blur()` | Makes it soft | `0px` |
| `brightness()` | Darker or lighter | `1` |
| `contrast()` | Weaker or stronger contrast | `1` |
| `grayscale()` | Removes the colour | `0` |
| `saturate()` | Weaker or stronger colour | `1` |
| `drop-shadow()` | A shadow that follows the shape | |

A filter works on the **whole element**, including its text and children.

### `drop-shadow()` or `box-shadow`?

`box-shadow` follows the **box**. `drop-shadow()` follows what is really **drawn**. For a star in a transparent PNG or an SVG icon, `box-shadow` gives a rectangle, and `drop-shadow()` gives a star:

```css
.star { filter: drop-shadow(0 4px 6px rgb(0 0 0 / 40%)); }
```

### `backdrop-filter`: frosted glass

`backdrop-filter` changes what is **behind** the element. The text on top stays sharp:

```css
.glass {
  background: rgb(255 255 255 / 75%);
  -webkit-backdrop-filter: blur(10px);      /* for older Safari versions */
  backdrop-filter: blur(10px);
}
```

The background must be partly see-through, or you will see no effect. Do not make it too transparent, because the text must stay readable on **every** photo that may appear behind it.

## Shapes

### Rounded corners

```css
.card  { border-radius: 12px; }
.pill  { border-radius: 999px; }                 /* fully round ends */
.round { border-radius: 50%; }                   /* a circle, if the box is square */
.tab   { border-radius: 12px 12px 0 0; }         /* top left, top right, bottom right, bottom left */
```

If a picture sticks out over the rounded corners of its card, add `overflow: hidden` to the card.

### `clip-path`: cutting a shape

`clip-path` works like a pair of scissors. Everything outside the shape becomes invisible:

```css
.circle   { clip-path: circle(50%); }
.triangle { clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.slanted  { clip-path: polygon(0 0, 100% 0, 100% 85%, 0 100%); }
```

Each point of a `polygon` is "from the left, from the top". Read the slanted one as: top left corner, top right corner, right side at 85% of the height, bottom left corner. The result is a banner with a slanted lower edge.

Remember two things. The element **keeps its full space** in the layout. And the scissors also cut off its own `box-shadow` and `outline`, so be careful with elements that can receive focus.

## A worked example

```html
<article class="photo-card">
  <img src="lake.jpg" alt="A lake at sunrise" width="600" height="400" />
  <h3>Morning at the lake</h3>
</article>
```

```css
.photo-card {
  overflow: hidden;
  border-radius: 12px;
  background: white;
  box-shadow: 0 1px 3px rgb(0 0 0 / 20%);
  transition: box-shadow 0.2s ease;
}

.photo-card img {
  display: block;
  width: 100%;
  height: auto;
  filter: saturate(0.8);
  transition: filter 0.2s ease;
}

.photo-card h3 { margin: 0; padding: 1rem; }

.photo-card:hover { box-shadow: 0 12px 24px rgb(0 0 0 / 20%); }
.photo-card:hover img { filter: saturate(1.1); }
```

When the pointer is over the card, it seems to rise and the colours get stronger.

## From experience

- **If people notice the shadow, it is too strong.** Start with an alpha of 10% to 20%.
- **Keep one light source.** If one shadow falls down, all of them should.
- **In dark mode, shadows nearly disappear.** Show height with a slightly lighter background or a thin border.
- **Large blurs are expensive.** Several blurred layers can make scrolling slow on cheap phones. Test on one.

## Common mistakes

- **Hard black shadows** with no blur and no transparency.
- **A shadow on everything.** If all things float, nothing stands out.
- **Expecting a shadow to make space.** Use `margin` or `gap`.
- **`overflow: hidden` on the parent,** which cuts off the shadows of its children.
- **Unreadable text on "glass".**

## Check yourself

1. In `box-shadow: 0 8px 20px 0 rgb(0 0 0 / 20%)`, what do `8px` and `20px` do?
2. You add a shadow to a star-shaped PNG and get a rectangle. What do you use instead?
3. What is the difference between `filter: blur(8px)` and `backdrop-filter: blur(8px)`?
4. Your slanted banner has a `box-shadow`, but you cannot see it. Why?

## Answers

1. `8px` moves the shadow down, and `20px` is the blur, which makes its edge soft.
2. `filter: drop-shadow(...)`. It follows the shape that is drawn. `box-shadow` follows the box.
3. `filter` blurs the element itself, with its text. `backdrop-filter` blurs only what is **behind** the element, so its text stays sharp.
4. `clip-path` cuts away everything outside the shape, and the shadow is outside.
