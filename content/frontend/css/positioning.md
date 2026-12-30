---
title: Positioning
reviewed: 2026-12-30
reviewEveryMonths: 12
---

By default, elements are placed one after another in the normal flow of the page. The `position` property lets you **break out of that flow** when you need to: to pin a header to the top, to put a badge on the corner of a card, to float a pop-up over everything else.

## Think of papers on a desk

Normally, you stack papers in a tidy pile, one under the other (**normal flow**). Sometimes you take one and **nudge it a little** from where it was (relative). Sometimes you **pin one onto a noticeboard** at an exact spot, no matter what is on the desk (absolute). Sometimes you stick a note **on the monitor glass**, so it stays in place when you shuffle the papers (fixed). And sometimes a sticky note **moves with the page until it reaches the top edge, then stays** (sticky).

## The five values of `position`

### `static` (the default)

The element is in normal flow. The `top`, `left`, `right`, `bottom` and `z-index` properties have **no effect**.

### `relative`

The element **stays in the flow** and keeps its original space, but you can nudge it with `top`, `left`, `right` and `bottom`, measured from where it would normally be.

```css
.nudged {
  position: relative;
  top: 10px;      /* moves it 10px DOWN from its normal spot */
  left: 20px;     /* moves it 20px to the RIGHT */
}
```

Note that the offsets push *away from* the named edge, so `top: 10px` moves it down. Other elements do not move to fill the gap, because the original space is still reserved.

Its more common job is quieter: `position: relative` on a parent makes it the **reference point** for absolutely positioned children (see next).

### `absolute`

The element is **taken out of the flow** (it takes up no space, and other elements act as if it were not there). It is positioned relative to its **nearest positioned ancestor**, which is the closest parent with `position` set to anything other than `static`. If there is none, it uses the page (the initial containing block).

```html
<div class="card">
  <span class="badge">New</span>
  <h3>Product</h3>
</div>
```

```css
.card  { position: relative; }        /* the reference box */
.badge {
  position: absolute;
  top: 8px;
  right: 8px;                         /* 8px from the card's top-right corner */
}
```

This "relative parent, absolute child" pair is the pattern behind badges, close buttons, dropdown menus and image captions. **If your absolute element jumps to a strange corner of the page, you forgot `position: relative` on the parent.**

An absolute element with no `width` shrinks to fit its content.

### `fixed`

The element is taken out of the flow and positioned relative to the **browser window (viewport)**. It stays in the same place on screen **when you scroll**.

```css
.chat-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
}
```

Good for floating action buttons, cookie banners and always-visible headers.

**The exception:** if an ancestor has a `transform`, `filter` or `perspective`, the element is fixed to **that ancestor** and not to the window, so it scrolls away with it. If a fixed element will not stay still, look for a `transform` above it.

### `sticky`

A hybrid. The element behaves like `relative` (normal flow) until the user scrolls to a certain point, then it **sticks** like `fixed`, inside its parent.

```css
.table-header {
  position: sticky;
  top: 0;          /* stick when it reaches the top of the viewport */
}
```

- You **must** give at least one offset (usually `top`), or nothing happens.
- It sticks only while its **parent** is still on screen.
- If an ancestor has `overflow: hidden`, `auto` or `scroll`, sticky may stop working, which is a common reason it fails.

## The offset properties: `top`, `right`, `bottom`, `left`

They only work on positioned elements (anything except `static`). A handy shorthand is `inset`:

```css
.overlay {
  position: fixed;
  inset: 0;          /* top, right, bottom, left all 0: covers the whole window */
}
```

## Stacking order: `z-index`

When positioned elements overlap, `z-index` decides who is on top. A higher number is closer to the viewer.

```css
.dropdown { position: absolute; z-index: 100; }
.modal    { position: fixed;    z-index: 1000; }
```

Rules:

- `z-index` works on **positioned** elements (and on flex and grid items). On a plain static element, it does nothing.
- Without z-index, later elements in the HTML paint on top of earlier ones.
- Elements can form a **stacking context** (for example, with `position` plus `z-index`, `opacity` below 1, or `transform`). A child's z-index only competes **inside** its parent's context, so a child with `z-index: 9999` cannot get above something outside its context. When a high z-index "does nothing", this is almost always why.
- Keep your numbers small and organised (such as 10 for dropdowns, 100 for modals), not 999999.

## Centring an overlay element

```css
.modal {
  position: fixed;
  inset: 0;
  margin: auto;
  width: 300px;
  height: 200px;      /* with a size set, inset: 0 and margin: auto centre it */
}
```

(In modern CSS, Flexbox and Grid are usually easier for centring: see those notes.)

## Quick summary

| Value | In normal flow? | Positioned relative to | Typical use |
| --- | --- | --- | --- |
| `static` | Yes | n/a | The default |
| `relative` | Yes (keeps its space) | Its own normal position | Small nudges, and as a reference box |
| `absolute` | No | Nearest positioned ancestor | Badges, popups, overlays inside a box |
| `fixed` | No | The viewport (or an ancestor with a `transform`) | Floating buttons, fixed headers |
| `sticky` | Yes, until it sticks | The scroll container | Headers that stick while scrolling |

## Common mistakes

- **Forgetting `position: relative` on the parent** of an absolute element.
- **Using absolute positioning for the whole page layout.** It is fragile. Use Flexbox and Grid.
- **`z-index` with no `position`,** which does nothing.
- **Fighting a z-index war** with ever bigger numbers instead of understanding stacking contexts.
- **A sticky element with no `top`,** or inside a parent with `overflow` set.
- **Fixed headers that cover content,** so add padding to the page or use `scroll-margin-top` for in-page links.
- **Moving things with `top` and `left` for animation.** Use `transform` instead (see *Transitions and transforms*).

## Check yourself

1. A close button should sit in the top-right corner of a card. Which `position` value goes on the card, and which on the button?
2. A sticky heading does not stick. Name two things to check.
3. A tooltip has `z-index: 9999` but is still covered by the next section. How is that possible?
4. A `position: fixed` button scrolls away with the page. What do you look for?

## Answers

1. `position: relative` on the card, and `position: absolute; top: 8px; right: 8px;` on the button.
2. Does it have an offset, such as `top: 0`? Does an ancestor have `overflow: hidden`, `auto` or `scroll`? Also check that its parent is tall enough for it to travel in.
3. Its parent forms a **stacking context**, so the 9999 counts only inside that parent. Raise the parent, or move the tooltip out of it.
4. An ancestor with `transform`, `filter` or `perspective`. The button is then fixed to that ancestor.
