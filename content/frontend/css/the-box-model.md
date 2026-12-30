---
title: The box model
reviewed: 2026-12-30
reviewEveryMonths: 12
---

In CSS, **every element is a rectangular box**. The **box model** describes the layers of that box: the **content** in the middle, then **padding**, then a **border**, then **margin** on the outside. Understanding it is the key to spacing and sizing everything correctly.

## Think of a framed picture on a wall

- The **picture** itself is the content.
- The **mat** (the white card around the picture, inside the frame) is the padding.
- The **frame** is the border.
- The **gap on the wall** between this frame and the next one is the margin.

Padding is *inside* the frame, and margin is *outside* it. That one sentence solves half of all spacing confusion.

```text
+----------------------------------------+
|                MARGIN                  |   space outside the border
|   +--------------------------------+   |
|   |            BORDER              |   |   the edge line
|   |   +------------------------+   |   |
|   |   |        PADDING         |   |   |   space inside the border
|   |   |   +----------------+   |   |   |
|   |   |   |    CONTENT     |   |   |   |   text, images, children
|   |   |   +----------------+   |   |   |
|   |   +------------------------+   |   |
|   +--------------------------------+   |
+----------------------------------------+
```

You can see this diagram for any element in DevTools: select it and look at the box model picture in the Styles or Computed panel.

## Width and height

```css
.box {
  width: 300px;
  height: 150px;
}
```

By default, `width` and `height` set the size of the **content area only**. Padding and border are added on top, so the box on screen is bigger than the number you wrote.

## Padding

Space between the content and the border. The background colour fills the padding too.

```css
.box { padding: 20px; }                  /* all four sides */
.box { padding: 10px 30px; }             /* top and bottom 10, left and right 30 */
.box { padding: 10px 20px 30px 40px; }   /* top, right, bottom, left (clockwise) */
```

The shorthand follows a clock: **top, right, bottom, left**. With two values, the first is top and bottom, and the second is left and right. You can also set one side: `padding-left: 12px`.

## Border

```css
.box {
  border: 2px solid crimson;     /* width, style, colour */
}
.box { border-bottom: 1px dashed gray; }
.box { border-radius: 8px; }     /* rounded corners */
.avatar { border-radius: 50%; }  /* a perfect circle on a square box */
```

- Styles include `solid`, `dashed`, `dotted`, `double`, `none`. Without a style, no border shows.
- `border-radius` rounds the corners.
- `outline` is similar to a border but is drawn outside the box and takes up no space. It is used for focus rings.

## Margin

Space outside the border that pushes other boxes away. A margin is always **transparent**.

```css
.box { margin: 20px; }
.box { margin: 0 auto; }      /* centre a block horizontally (it needs a width) */
.box { margin-top: 40px; }
```

`margin: 0 auto` is the classic way to centre a box. The `auto` on the left and right shares the leftover space equally.

### Margin collapsing

Here is a surprise. When the **vertical margins of two block elements touch**, they **collapse** into a single margin, the bigger of the two. They do not add up.

```css
p { margin: 20px 0; }
```

Two paragraphs with 20px of margin above and below do not have 40px between them. They have **20px**. This applies to vertical margins only, not to horizontal ones, and it does not happen inside flex or grid containers.

## The size trap, and the fix: `box-sizing`

With the default behaviour (`content-box`), this box:

```css
.box {
  width: 200px;
  padding: 20px;
  border: 5px solid black;
}
```

takes up **250px** of width: 200 content + 20 + 20 padding + 5 + 5 border. Adding a padding makes the box bigger, which breaks layouts. For example, `width: 100%` plus padding sticks out of its parent.

The fix is `box-sizing: border-box`. Now `width` includes the padding and border, so the box stays **200px**, and the content shrinks to fit.

Almost every modern site starts with this reset:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}
```

After that, a width means what it says.

## Setting limits

```css
.card {
  width: 100%;
  max-width: 600px;     /* never wider than 600px, but shrinks on a small screen */
  min-height: 200px;    /* at least this tall; it grows if the content needs more */
}
```

`max-width` is better than a fixed `width` for responsive pages. Likewise, prefer `min-height` to `height`, so content that is longer than you expected does not overflow the box.

## When content is too big: `overflow`

```css
.box { height: 100px; overflow: hidden; }   /* cut off what does not fit */
.box { overflow: auto; }                    /* add scrollbars only if needed */
.box { overflow: scroll; }                  /* always show scrollbars */
.box { overflow: visible; }                 /* the default: spill outside the box */
```

## Which elements use the box model fully?

- **Block elements** (`div`, `p`, `h1`) use all of it: width, height, and margins and padding on all sides.
- **Inline elements** (`span`, `a`) ignore `width` and `height`, and their vertical margins do not push other lines away. (This is covered in the *Display* note.)

## A worked example

```css
.card {
  width: 300px;
  padding: 16px;
  border: 1px solid #ccc;
  margin: 24px auto;
  box-sizing: border-box;
}
```

Because of `border-box`, the card is exactly 300px wide, with 16px of inner space, a thin border, and 24px of space above and below. `auto` centres it in its parent.

## Common mistakes

- **Mixing up padding and margin.** Padding is inside the border, and margin is outside.
- **Forgetting `box-sizing: border-box`,** then wondering why a 100% width box overflows.
- **Expecting vertical margins to add up.** Adjacent ones collapse.
- **Using `margin: auto` without a width,** so there is no space to share.
- **A fixed `height`** that cuts off text.
- **Setting `margin` on an inline element** and expecting the usual result.
- **Not using DevTools.** The box diagram shows exactly where each pixel goes.

## Check yourself

1. A box has `width: 200px; padding: 10px; border: 2px solid;` with the default `box-sizing`. How wide is it on screen? How wide would it be with `box-sizing: border-box`?
2. One paragraph has `margin-bottom: 30px` and the next one has `margin-top: 20px`. How big is the gap?
3. You want space between a button's text and its edge. Is that padding or margin?

## Answers

1. 224px: 200 + 10 + 10 + 2 + 2. With `border-box` it is exactly 200px, and the content shrinks to 176px.
2. **30px.** Vertical margins collapse into the larger one. They do not add up to 50.
3. Padding, because the space is **inside** the border. The background colour fills it, too.
