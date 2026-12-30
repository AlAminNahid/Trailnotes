---
title: Images and icons in CSS
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Pictures and icons cause many small problems: a photo is squashed, an icon has the wrong colour, or the page jumps while it loads. A few properties solve nearly all of them.

## Think of a photo and a picture frame

You have a tall photo and a wide frame. You can **stretch** the photo (everyone looks fat), **trim** it to fit, or show it **whole** with empty space at the sides. A framer also asks which part of the photo must stay visible. CSS asks exactly the same questions.

## Start with a safe default

```css
img, svg, video {
  display: block;
  max-width: 100%;
}

img, video { height: auto; }
```

- `max-width: 100%` stops an image from being wider than its container.
- `height: auto` keeps its shape when the width changes.
- `display: block` removes the small gap that inline images leave below them.

Keep `width` and `height` in the HTML as well. The browser uses them to reserve the right space before the image arrives, so the text does not jump.

## `object-fit`: fitting a photo into a box

In a grid of cards, all the pictures should have the same shape, but the real photos never do.

```html
<img class="cover" src="team.jpg" alt="Our team at the office" width="1200" height="1600" />
```

```css
.cover {
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
```

| `object-fit` | The photo is... | Good for |
| --- | --- | --- |
| `fill` (default) | Stretched | Almost never |
| `cover` | Trimmed to fill the box | Photos, avatars |
| `contain` | Shown whole, perhaps with empty space | Logos, products |
| `scale-down` | Like `contain`, but never enlarged | Small logos |

It works only when the box has a **size of its own**, from `aspect-ratio` or from a width and a height.

### `object-position`: which part stays visible

`cover` trims evenly on both sides. In a portrait, the face may be cut off. Tell the browser what to keep:

```css
.portrait { object-fit: cover; object-position: center top; }
```

## `<img>` or `background-image`?

| Use `<img>` when... | Use `background-image` when... |
| --- | --- |
| The picture is part of the **content** | It is only **decoration** |
| It needs `alt` text | Nobody would miss it |
| You want lazy loading and `srcset` | You want a pattern or a gradient above it |

A simple test: if the picture did not load, would the reader lose information? If yes, use `<img>`.

## Icons: use SVG

An **SVG** is a picture made of shapes and not of pixels. It is sharp at every size, usually very small, and CSS can change its colour. There are two main ways to use one.

### 1. Inline SVG, coloured by CSS

```html
<button class="icon-button" type="button">
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
  Add item
</button>
```

```css
.icon {
  width: 1.25em;
  height: 1.25em;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  flex-shrink: 0;
}

.icon-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  color: royalblue;
}
```

Three ideas make this work everywhere:

- **`viewBox="0 0 24 24"`** is the drawing's own coordinate system. It lets the icon scale to any size.
- **`em` sizes** make the icon grow with the text next to it.
- **`currentColor`** gives the icon the colour of the text. If the text changes on hover or in dark mode, the icon follows.

Some icons are drawn with lines (`stroke`) and some with filled shapes (`fill`). If you set the wrong one, the icon disappears or becomes a solid blob.

### 2. An SVG file in an `<img>`

```html
<img src="logo.svg" alt="Trailnotes" width="120" height="32" />
```

This is simple, and the browser can cache the file. But your page's CSS **cannot reach inside it**, so you cannot change its colour with `fill` or `currentColor`. It suits a logo with fixed colours.

## Icons and accessibility

- **An icon next to text** is decoration. Hide it with `aria-hidden="true"`, or it may be read as well as the text.
- **An icon alone in a button** needs a name: `<button aria-label="Close">`. The SVG inside still gets `aria-hidden="true"`.
- **Do not trust icons too much.** Everyone knows the magnifying glass. Most other icons are clearer with a word next to them.

An **emoji** is easy to use as an icon, but it looks different on every device, and you cannot choose its colour. Older projects often use an **icon font**. For new work SVG is better, because a font loads many icons you never use and shows empty boxes if it fails.

## A worked example: an avatar

```html
<img class="avatar" src="mina.jpg" alt="Mina Rahman" width="400" height="600" />
```

```css
.avatar {
  width: 4rem;
  height: 4rem;
  border-radius: 50%;
  object-fit: cover;
  object-position: center top;
  background: #ddd;              /* seen while the photo loads */
}
```

A tall photo becomes a neat circle, the face stays visible, and a grey circle holds the place until the photo arrives.

## From experience

- **Always test with the wrong photo:** a very tall one, a very wide one and a missing one. Users upload all three.
- **CSS does not make a file smaller.** A photo of 4000 pixels, shown at 200, is still downloaded completely. Resize the file, or use `srcset`.
- **Choose one icon set** and stay with it. Icons with different line widths make a page look untidy.

## Common mistakes

- **Setting a width and a height without `object-fit`,** so faces are stretched.
- **`object-fit` on a box with no size of its own,** so nothing happens.
- **Important content in a `background-image`,** where screen readers cannot find it.
- **An icon button with no name.**
- **An SVG without a `viewBox`,** which is cut off instead of scaled.

## Check yourself

1. A tall photo must fill a square without being stretched. Which two properties do you need, apart from the width?
2. The person's head is cut off. Which property helps?
3. Your icon is loaded with `<img src="star.svg">`. You write `color: gold`, but nothing changes. Why?
4. When does an icon get `aria-hidden="true"`, and when does the button need an `aria-label`?

## Answers

1. `aspect-ratio: 1` (or an equal height) and `object-fit: cover`.
2. `object-position`, for example `object-position: center top`.
3. An SVG inside `<img>` is a separate picture, and your page's CSS cannot reach into it. Put the `<svg>` directly into the HTML and use `currentColor`.
4. The icon always gets `aria-hidden="true"` when it is decoration or when something else gives the name. The button needs an `aria-label` when it has **no visible text**.
