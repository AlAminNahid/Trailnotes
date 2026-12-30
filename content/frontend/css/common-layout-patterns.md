---
title: Common layout patterns
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Most websites are built from the **same few layouts**: a header with a logo and links, a grid of cards, a sidebar next to the content, a footer at the bottom, a pop-up in the middle. If you know a reliable recipe for each one, you can build almost any page.

## Think of a cook's basic recipes

A good cook does not invent a new way to make rice every day. They know a handful of basic recipes by heart and combine them into hundreds of meals. Layout patterns are the same. Learn them once, understand **why** each one works, and then change the details.

## Pattern 1: a centred page container

Text that runs across a whole wide screen is hard to read. A container keeps the content in the middle:

```html
<div class="container">
  <h1>Welcome</h1>
  <p>The content of the page goes here.</p>
</div>
```

```css
.container {
  width: min(100% - 2rem, 70rem);
  margin-inline: auto;
}
```

Read the `min()` as "the smaller of the two". On a phone, the first value wins, and the page keeps a 1rem gap on each side. On a large screen, the container stops at 70rem. The automatic margins put it in the middle. You can do maths inside `min()` without writing `calc()`.

## Pattern 2: a header with a logo and links

```html
<header class="site-header">
  <a class="logo" href="/">Shop</a>
  <nav aria-label="Main">
    <ul class="nav-list">
      <li><a href="/new">New</a></li>
      <li><a href="/sale">Sale</a></li>
      <li><a href="/help">Help</a></li>
    </ul>
  </nav>
</header>
```

```css
.site-header {
  display: flex;
  flex-wrap: wrap;                    /* no room? The menu moves below the logo */
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem 2rem;
  padding: 1rem;
}

.nav-list {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
```

There are only two items in the header, the logo and the menu, so `space-between` pushes them to opposite ends. Because of `flex-wrap`, this header already works on a small phone.

## Pattern 3: a grid of cards

```html
<ul class="card-grid">
  <li class="card">
    <h2>Notebook</h2>
    <p>120 pages of thick paper.</p>
    <a href="/notebook">View notebook</a>
  </li>
  <li class="card">
    <h2>Pen set</h2>
    <p>Five colours that do not smudge, in a small metal box.</p>
    <a href="/pens">View pen set</a>
  </li>
</ul>
```

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border: 1px solid #ddd;
}

.card a { margin-top: auto; }         /* push the link to the bottom of the card */
```

Two small details make this version strong:

- **`min(100%, 16rem)`** is safer than a plain `16rem`. In a space narrower than 16rem, the card shrinks and does not stick out.
- **`margin-top: auto`** takes all the free space above the link, so the links line up even if the texts have different lengths.

With `auto-fit`, two cards stretch across the whole row. Use `auto-fill` if they should keep their size and leave the rest empty.

## Pattern 4: a sidebar next to the content

```html
<div class="with-sidebar">
  <aside>Filters</aside>
  <main>Products</main>
</div>
```

```css
.with-sidebar {
  display: grid;
  gap: 2rem;
}

@media (min-width: 50rem) {
  .with-sidebar { grid-template-columns: 16rem minmax(0, 1fr); }
}
```

On a phone, there is one column and the parts are stacked. From 50rem there are two. `minmax(0, 1fr)` lets the main column shrink, even if it contains a wide table or a code block.

To keep the sidebar in view while the page scrolls:

```css
.with-sidebar aside {
  position: sticky;
  top: 1rem;
  align-self: start;       /* without this, the sidebar is as tall as the row and has no room to move */
}
```

## Pattern 5: a footer that stays at the bottom

On a page with little content, the footer often floats in the middle of the screen, with an ugly empty space below it.

```html
<body>
  <header>Header</header>
  <main>A short page.</main>
  <footer>Footer</footer>
</body>
```

```css
body {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
  margin: 0;
}
```

The body is at least as tall as the screen. The header and footer take what they need, and the `1fr` row takes all the rest. If the content is long, the page simply grows and the footer moves down. Nothing ever overlaps.

## Pattern 6: a pop-up in the middle

Use `<dialog>` and open it with `showModal()`. The browser puts it in the middle, above everything, and handles the keyboard (see *Modern HTML*). You only style it:

```html
<dialog class="modal" aria-labelledby="modal-title">
  <h2 id="modal-title">Delete this photo?</h2>
  <form method="dialog"><button>Cancel</button></form>
</dialog>
```

```css
.modal {
  width: min(100% - 2rem, 28rem);
  max-height: 80dvh;
  overflow: auto;                      /* long content scrolls inside the box */
  border: none;
  border-radius: 12px;
  padding: 1.5rem;
}

.modal::backdrop { background: rgb(0 0 0 / 60%); }
```

If your reset sets `margin: 0` on everything, add `margin: auto` to the dialog. The browser needs it for centring.

## Pattern 7: even vertical spacing

Margins on every element are hard to control. Let the parent decide the space between its children:

```html
<article class="stack">
  <h2>Title</h2>
  <p>First paragraph.</p>
  <p>Second paragraph.</p>
</article>
```

```css
.stack > * { margin-block: 0; }
.stack > * + * { margin-block-start: 1rem; }
```

The second selector means "every child that comes **after** another child". So there is space between the elements, but none before the first or after the last.

## Which tool for which job?

| You want | Use |
| --- | --- |
| Things in one line (menu, buttons) | Flexbox |
| Rows and columns that line up | Grid |
| Equal cards, as many as fit | Grid with `auto-fit` and `minmax()` |
| The skeleton of the page | Grid |
| Something on top of a corner | `position: absolute` in a `relative` parent |
| Something that stays while you scroll | `position: sticky` |
| Text around a picture | `float` (this is the only everyday job it still has) |

## From experience

- **Try without a media query first.** Wrapping flex rows and `auto-fit` grids adapt by themselves, even in places you did not think of.
- **Space belongs to the parent.** Use `gap` or the stack pattern. A card with its own outer margin is hard to reuse somewhere else.
- **Test with bad content:** a very long title, no picture, one card, twenty cards. Real data is never as neat as the design.

## Common mistakes

- **A fixed `height` on cards.** One longer text spills out. Let the grid make them equal.
- **`width: 100vw` for a full-width part.** On many computers this includes the scroll bar, so the page scrolls sideways. Use `100%`.
- **`position: fixed` for the footer** to push it down. It covers the content.
- **Changing the order with CSS** so that it no longer matches the HTML. Keyboard users then jump around.

## Check yourself

1. How does `grid-template-rows: auto 1fr auto` keep the footer at the bottom of a short page?
2. Why is `minmax(min(100%, 16rem), 1fr)` safer than `minmax(16rem, 1fr)`?
3. Three cards have texts of different lengths. How do you line up their links at the bottom?
4. Your sticky sidebar in a grid does not stick. Which line is probably missing?

## Answers

1. The body is at least as tall as the screen. The header and footer take only what they need, and the `1fr` row takes all the space that is left, so the footer is pushed down.
2. In a space narrower than 16rem, the plain version keeps the column at 16rem and sticks out. With `min(100%, 16rem)`, the column is never wider than its container.
3. Make each card a flex container with `flex-direction: column`, and give the link `margin-top: auto`.
4. `align-self: start`. By default the sidebar stretches to the height of the row, so it has no space in which to move.
