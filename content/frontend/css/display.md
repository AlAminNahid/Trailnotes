---
title: Display
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The `display` property decides **what kind of box** an element makes, and therefore how it sits among its neighbours: on its own line, inside a line of text, or not at all. It is also the switch that turns on modern layout tools such as Flexbox and Grid.

## Think of furniture in a room

Some furniture takes a whole wall (a sofa along the back, with nothing beside it). Some pieces sit side by side in a row (chairs along a table). Some are tiny objects placed on a line of shelf. And some are packed away in the cupboard and take no room at all. `display` chooses which of these an element is.

## The main values

### `display: block`

A block element starts on a **new line** and stretches across the **full width** available. You can set its width, height, margin and padding on all sides.

Block by default: `div`, `p`, `h1` to `h6`, `ul`, `section`, `header`, `form`. An `li` is almost the same: its value is `list-item`, which is a block with a bullet or number.

### `display: inline`

An inline element sits **within a line of text**, only as wide as its content. It cannot start a new line by itself. `width` and `height` have **no effect** on it, and vertical margins do not push other lines away. (Left and right padding and margins do work.)

Inline by default: `span`, `a`, `strong`, `em`, `img` (technically a replaced inline element), `code`.

### `display: inline-block`

A mix of both: it flows **in a line** like inline, but you **can set width, height and margins** like a block. It is useful for small tags and badges. `<button>` and `<input>` are inline-block already.

```css
.tag {
  display: inline-block;
  width: 80px;
  padding: 4px;
  text-align: center;
}
```

### `display: none`

The element is **removed**: it is not drawn, takes up no space, and is ignored by screen readers. It is as if it were not in the HTML.

### `display: flex` and `display: grid`

These turn an element into a **layout container**, and arrange its children in rows and columns. They have their own notes (*Flexbox* and *CSS Grid*).

A container with `display: flex` (or `grid`) is still a block-level box. Their inline versions, `inline-flex` and `inline-grid`, make a container that sits inside a line of text.

## Seeing the difference

```html
<span class="demo">One</span>
<span class="demo">Two</span>
<div class="demo">Three</div>
<div class="demo">Four</div>
```

```css
.demo {
  width: 100px;
  height: 40px;
  background: lightblue;
  margin: 4px;
}
```

- The two `span` elements stay on the **same line**, and their `width` and `height` do nothing. They are only as big as their text.
- The two `div` elements each take their **own line**, and they are really 100px by 40px.

Now make the spans behave:

```css
span.demo { display: inline-block; }
```

Both spans keep sitting on one line, and now the 100px by 40px size is applied.

## Changing the default

Any element can be switched to any display value. A common use is turning a list of links into a horizontal menu:

```css
nav li { display: inline-block; }
```

or making a link fill its whole clickable area:

```css
nav a { display: block; padding: 12px 16px; }
```

A block link is much easier to click or tap, because the entire box is the target.

## The little gap between inline-blocks

Inline and inline-block elements are treated like words in a sentence, so the **space between them in your HTML** shows up as a gap of about a character wide.

```html
<span class="box">A</span>
<span class="box">B</span>
```

There is a visible gap between A and B even when you set no margin. If you do not want it, use Flexbox instead (it ignores whitespace between items), or remove the whitespace. This is one of the reasons Flexbox replaced inline-block layouts.

## Hiding things: three different ways

These look similar, but they behave differently:

| Method | Takes up space? | Visible? | Read by screen readers? | Can be clicked or focused? |
| --- | --- | --- | --- | --- |
| `display: none` | **No** (removed) | No | No | No |
| `visibility: hidden` | **Yes** (a blank hole remains) | No | No | No |
| `opacity: 0` | **Yes** | No (transparent) | **Yes** | **Yes** (still there!) |

- Use `display: none` to remove something completely, such as a closed menu.
- Use `visibility: hidden` to hide something but keep the layout from shifting.
- Use `opacity: 0` for fade effects. Be careful, since an invisible element can still be clicked and tabbed to.

The HTML `hidden` attribute works by giving the element `display: none`, but only as a **weak browser default**. Any `display` in your own CSS beats it:

```css
.menu { display: flex; }                      /* <nav class="menu" hidden> is now VISIBLE */
[hidden] { display: none !important; }        /* a common one-line fix */
```

## A hidden bonus: `display: contents`

`display: contents` makes an element's own box disappear, while its **children** act as if they belonged to the parent. It is advanced, so for now just know that it exists.

## Common mistakes

- **Setting `width` and `height` on a `span`** or other inline element, and seeing nothing change.
- **Setting a vertical margin on an inline element** and expecting space between lines.
- **Using `opacity: 0` to hide a menu** that is still reachable with the keyboard.
- **Forgetting the gap between inline-block items.**
- **Using `display: none` for content that screen readers need,** or using it for a "skip link".
- **Confusing `display: none` and `visibility: hidden`,** then wondering why the layout shifted.

## Check yourself

1. You want three small coloured badges in a row, each exactly 60px wide and 30px high. Which `display` value should the badge elements have, and why not `inline`?
2. You add the `hidden` attribute to `<nav class="menu">`, but it stays visible. The CSS says `.menu { display: flex; }`. Why?
3. You want to hide an element, but its space must stay empty. Which property do you use?

## Answers

1. `inline-block`, because `inline` ignores `width` and `height`. (Making the parent a flex container works, too.)
2. `hidden` is only a weak browser default, and your own `display: flex` beats it. Add `[hidden] { display: none !important; }`.
3. `visibility: hidden`. With `display: none` the space would disappear.
