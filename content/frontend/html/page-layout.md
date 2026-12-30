---
title: Page layout
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A web page is usually built from **boxes inside boxes**: a header at the top, a menu, a main area, a footer at the bottom. In HTML, the generic building blocks for these boxes are `<div>` and `<span>`, and `id` and `class` attributes give the boxes names so that CSS can style them.

## Think of rooms and labelled boxes

Picture moving house with cardboard boxes. You put kitchen things in one box and write "KITCHEN" on it. Some boxes hold smaller boxes. The box does not do anything on its own, but its label tells you what is inside and where it goes.

`<div>` is a plain box. `id` and `class` are the labels.

## Block and inline elements

Most elements behave as either **block** or **inline** by default. This decides how they sit on the page.

| | Block elements | Inline elements |
| --- | --- | --- |
| **Behaviour** | Start on a **new line** and stretch to the **full width** available | Stay **inside the line** of text and take only the space they need |
| **Examples** | `<div>`, `<p>`, `<h1>` to `<h6>`, `<ul>`, `<form>`, `<header>`, `<section>` | `<span>`, `<a>`, `<strong>`, `<em>`, `<code>`, `<img>` |
| **Can contain** | Blocks and inline elements | Mostly inline elements and text |

```html
<p>This is a paragraph with a <a href="#">link</a> and some <strong>bold</strong> text.</p>
<p>The second paragraph starts on a new line.</p>
```

The link and the bold text stay inside the first line of the paragraph, but each `<p>` starts on its own line. This is the difference in action.

A few elements have a type of their own. `<button>` and `<input>` sit in the line like inline elements, but they accept a width and height. A `<li>` is a block with a bullet, and a `<table>` has its own table layout. CSS can change all of this with one property (see *Display*), so treat block and inline as a **starting point** and not as a law.

## `<div>`: a block-level box

`<div>` (division) groups other elements into a block. It has **no meaning and no look** by itself. It is just a container for layout and styling.

```html
<div class="card">
  <h2>Product name</h2>
  <p>A short description.</p>
  <a href="/buy">Buy now</a>
</div>
```

With CSS you can then give `.card` a border, a background, spacing or a position.

## `<span>`: an inline container

`<span>` wraps a small piece of **text inside a line**, so you can style just that part:

```html
<p>The price is <span class="price">₹499</span> only.</p>
```

## `id` and `class`

These attributes **name** elements so CSS and JavaScript can target them.

| | `id` | `class` |
| --- | --- | --- |
| **Unique?** | **Yes**: one per page | **No**: reuse on many elements |
| **Many per element?** | One id | Many classes, separated by spaces |
| **CSS selector** | `#hero` | `.card` |
| **Also used for** | Link targets (`#contact`), label connections | Styling groups of similar things |

```html
<div id="hero" class="section dark">...</div>
<div class="card featured">...</div>
<div class="card">...</div>
```

```css
#hero { background: black; }
.card { border: 1px solid #ccc; }
.featured { border-color: gold; }
```

In practice, **use classes for styling** and keep `id` for special cases such as in-page links and form labels. Choose names that describe the **purpose** (`card`, `price`) rather than the look (`red-box`), so the name still makes sense when the design changes.

## A page built from boxes

Before special layout tags existed, whole pages were built with `<div>` elements like this:

```html
<body>
  <div id="header">
    <h1>My Website</h1>
    <div id="menu">...links...</div>
  </div>

  <div id="main">
    <div id="content">...articles...</div>
    <div id="sidebar">...extra links...</div>
  </div>

  <div id="footer">Copyright 2026</div>
</body>
```

It works, but every box is just a "division", and the names only exist for humans. Modern HTML has special tags for these roles (`<header>`, `<main>`, `<footer>`), which are covered in the next topics on *Semantic HTML*.

## HTML structures, CSS arranges

A key point for beginners: **HTML alone does not put boxes side by side.** By default, block elements simply stack from top to bottom. To place a sidebar next to the main content, make a navigation bar horizontal, or centre things, you use CSS layout tools called **Flexbox** and **Grid**. HTML's job is to create the right boxes in the right order, and CSS arranges them.

## Nesting rules

- **Block elements cannot go inside a `<p>`.** If you write a `<div>` inside a `<p>`, the browser quietly closes the paragraph before the div, and your structure is not what you typed.
- Inline elements should not contain block elements. An `<a>` is allowed to wrap larger blocks in modern HTML, but a `<span>` is for text.
- Do not nest too deeply. A layout with `div` inside `div` inside `div` ten levels deep is hard to read and to change. This is often called **"div soup"**.

## Common mistakes

- **Using `<div>` for everything,** when a meaningful element exists (a list, a heading, a button).
- **Duplicate `id` values** on a page.
- **Naming by looks:** `.blue-text` becomes wrong when the colour changes.
- **Putting a block inside a paragraph.**
- **Expecting HTML to create columns.** That is CSS.
- **Forgetting that `<span>` has no meaning** and cannot replace headings or buttons.

## Check yourself

1. You want to colour just the word "sale" inside the sentence "Big sale today". Should you wrap it in a `<div>` or a `<span>`? Why?
2. Can two elements have the same `id`? Can they have the same class?
3. What does `class="card featured"` mean?

## Answers

1. A `<span>`, because it stays inside the line. A `<div>` is a block, so it would push "sale" onto its own line (and a `<div>` is not allowed inside a `<p>`).
2. An `id` must be **unique** on the page. A class can be used on as many elements as you like.
3. The element has **two** classes, `card` and `featured`. The rules for both of them apply.
