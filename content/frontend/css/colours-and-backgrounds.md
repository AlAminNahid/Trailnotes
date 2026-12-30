---
title: Colours and backgrounds
reviewed: 2026-12-30
reviewEveryMonths: 12
---

CSS gives you many ways to write a colour, and a rich set of properties for backgrounds: flat colours, images, gradients and combinations of them. These are the tools that give a page its mood and identity.

## Think of a painter's palette

A painter chooses colours by name ("red"), by exact mixing ("this much red, this much green, this much blue"), or by describing them ("a bright, strong orange"). CSS offers the same three styles.

## The two colour properties

- `color` sets the colour of the **text** (and anything that uses the text colour, such as a border by default).
- `background-color` sets the colour **behind** an element.

```css
.banner {
  color: white;
  background-color: darkslateblue;
}
```

## Ways to write a colour

### 1. Colour names

There are about 140 built-in names: `red`, `tomato`, `skyblue`, `gold`, `darkgreen`, `rebeccapurple`, and so on. Easy to read, but limited.

### 2. Hexadecimal: `#rrggbb`

Two hex digits for each of red, green and blue, from `00` (none) to `ff` (full).

```css
color: #ff0000;   /* red   */
color: #00ff00;   /* green */
color: #0000ff;   /* blue  */
color: #ffffff;   /* white */
color: #000000;   /* black */
color: #f80;      /* a short form: #ff8800 */
```

Design tools usually give you colours in hex.

### 3. RGB: `rgb(red, green, blue)`

The same idea with ordinary numbers from 0 to 255:

```css
color: rgb(255, 0, 0);       /* red */
color: rgb(255 136 0);       /* orange; modern syntax uses spaces */
color: rgb(0 0 0 / 50%);     /* black at 50% opacity */
```

Mixing light is **additive**: red plus green gives yellow, and all three at full make white.

### 4. HSL: `hsl(hue, saturation, lightness)`

This is often the easiest way to **think** about colour:

- **Hue** is the position on the colour wheel in degrees: 0 is red, 120 is green, 240 is blue.
- **Saturation** is how vivid it is (0% is grey, 100% is pure).
- **Lightness** is how light it is (0% is black, 50% is normal, 100% is white).

```css
color: hsl(0 100% 50%);      /* red */
color: hsl(210 80% 50%);     /* a strong blue */
color: hsl(210 80% 30%);     /* the same blue, darker */
color: hsl(210 80% 90%);     /* the same blue, very pale */
```

To make a lighter or darker version of a colour, change just the lightness. That is why HSL is great for building a palette.

### 5. OKLCH: `oklch(lightness chroma hue)`

HSL has one weakness: its "lightness" is not what your eye sees. `hsl(60 100% 50%)` (yellow) looks far brighter than `hsl(240 100% 50%)` (blue), although both say 50%. **OKLCH** was designed to match human sight, so equal lightness really looks equal:

```css
color: oklch(60% 0.18 250);      /* a blue */
color: oklch(60% 0.18 150);      /* a green that looks about as light */
color: oklch(85% 0.08 250);      /* a pale version of the blue */
```

- **Lightness** goes from 0% (black) to 100% (white).
- **Chroma** is how strong the colour is: 0 is grey, and most strong colours are between 0.1 and 0.3.
- **Hue** is an angle, as in HSL, but the numbers are different: red is near 30, green near 145 and blue near 260.

It is a very good choice for a whole palette, and all major browsers support it. Hex, RGB and HSL are still fine for everyday work. Use DevTools to convert between them.

### Transparency

Add a fourth value for **alpha**, from 0 (invisible) to 1 (solid):

```css
background-color: rgba(0, 0, 0, 0.5);    /* half-transparent black (older style) */
background-color: rgb(0 0 0 / 0.5);      /* the same, modern style */
```

There is also `opacity`, but it works differently:

| | `rgb(... / 0.5)` on the background | `opacity: 0.5` |
| --- | --- | --- |
| What fades | Only the background colour | The **whole element**, including its text and children |

Use alpha colours for see-through backgrounds, and keep `opacity` for fading a whole element.

### Special values

- `transparent` means fully see-through.
- `currentColor` means "whatever the text colour is right now". It is handy for borders and icons that should match the text.

```css
.button { color: teal; border: 2px solid currentColor; }
```

## Choosing colours that work

- **Contrast matters.** Text must stand out from the background (at least 4.5 to 1 for normal text, see *Accessibility basics*).
- **Do not use colour alone** to carry meaning, such as red for errors. Add an icon or words.
- **Use a small palette:** one main colour, one accent, and some neutral greys.
- Pick colours with a tool: browser DevTools has a colour picker, and sites such as coolors.co help you build palettes.

## Backgrounds

### Background image

```css
.hero {
  background-image: url("images/mountains.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
```

| Property | Common values | Meaning |
| --- | --- | --- |
| `background-image` | `url(...)` | The picture to show |
| `background-repeat` | `repeat` (default), `no-repeat`, `repeat-x`, `repeat-y` | Whether to tile it |
| `background-size` | `cover`, `contain`, `200px`, `50%` | `cover` fills the whole box (and may crop). `contain` shows the whole image (and may leave gaps) |
| `background-position` | `center`, `top right`, `20px 40px` | Where it sits in the box |
| `background-attachment` | `scroll` (default), `fixed` | `fixed` keeps it still as the page scrolls |

`background-size: cover` plus `background-position: center` is the standard recipe for a big photo behind a title.

If the image is important content (and not decoration), use an `<img>` with `alt` text instead. Background images are invisible to screen readers.

When text sits on a photo, make sure it stays readable. A common trick is to darken the image with a gradient layer on top.

### Gradients

A gradient is a smooth blend between colours, and it counts as a background **image**:

```css
.a { background: linear-gradient(to right, #ff7e5f, #feb47b); }
.b { background: linear-gradient(135deg, navy, teal 60%, lime); }
.c { background: radial-gradient(circle, white, steelblue); }
```

- `linear-gradient(direction, colour, colour, ...)` blends along a line. The direction can be `to right` or an angle such as `135deg`.
- `radial-gradient(...)` blends outward from a centre.
- You can set where each colour sits with a percentage.

### Several backgrounds at once

Separate them with commas. The first one is on top:

```css
.hero {
  background:
    linear-gradient(rgb(0 0 0 / 50%), rgb(0 0 0 / 50%)),   /* a dark layer for readability */
    url("images/mountains.jpg") center / cover no-repeat;
}
```

### The `background` shorthand

`background` combines the individual properties in one line. If you write it, anything you leave out is reset to its default, which can surprise you. When in doubt, use the long forms.

## Common mistakes

- **Light grey text on a white background,** which fails contrast.
- **Using `opacity` on a box** and being surprised that its text became faint too.
- **Forgetting `background-size`,** so a huge image shows only its top-left corner.
- **A wrong image path** in `url()`. It is relative to the CSS file, not to the HTML page.
- **Setting a background image on an element with no height,** so nothing appears.
- **Putting important content in a background image.**
- **Writing hex without the `#`.**

## Check yourself

1. You want a full-width banner with a photo that always fills the box and stays centred, with white text on top. Which background properties and values would you use?
2. You want a see-through black box with solid white text. Do you use `opacity: 0.5`?
3. You have `hsl(210 80% 50%)` and need a paler version. Which number do you change?

## Answers

1. `background-image: url(...)`, `background-size: cover`, `background-position: center` and `background-repeat: no-repeat`. Add a dark gradient layer above the photo, so that the white text stays readable, and a `background-color` in case the photo does not load.
2. No. `opacity` fades the text too. Use a colour with alpha: `background-color: rgb(0 0 0 / 50%)`.
3. The last one, the lightness. For example, `hsl(210 80% 90%)`.
