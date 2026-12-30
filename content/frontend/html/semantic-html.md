---
title: Semantic HTML
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Semantic HTML** means choosing elements for their **meaning**, not for how they look. A menu is a `<nav>`, a page title is an `<h1>`, a clickable action is a `<button>`. When elements say what they are, browsers, search engines and screen readers can understand the page, not just display it.

## Think of labelled rooms against unlabelled boxes

Walk into a building where every room has a sign: Reception, Library, Exit. Now imagine the same building with doors marked only "Room". You could still find things, but only by opening every door. A blind visitor, or a search robot, is in that second building when a page is made only of `<div>` elements.

## The problem: "div soup"

Here is a page made only of divs. It can look perfectly fine once styled:

```html
<div class="header">
  <div class="logo">My Blog</div>
  <div class="menu">
    <div class="link">Home</div>
    <div class="link">About</div>
  </div>
</div>
<div class="content">
  <div class="title">Why I love maps</div>
  <div class="text">Maps tell stories...</div>
</div>
<div class="footer">Copyright 2026</div>
```

To a computer, this is just "a div inside a div inside a div". There is no heading, no list of links, no main area. Nothing tells a screen reader where the navigation ends or where the real content starts.

## The same page, with meaning

```html
<header>
  <p class="logo">My Blog</p>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/about">About</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <h1>Why I love maps</h1>
    <p>Maps tell stories...</p>
  </article>
</main>

<footer>
  <p>Copyright 2026</p>
</footer>
```

It looks identical in the browser, but now every part has a role.

## The main semantic elements

| Element                        | Meaning                                                | Notes                                                |
| ------------------------------ | ------------------------------------------------------ | ---------------------------------------------------- |
| `<header>`                     | Introductory content for a page or a section           | Often has a logo, a title and navigation             |
| `<nav>`                        | A block of **major** navigation links                  | Not for every group of links                         |
| `<main>`                       | The main content that is **unique to this page**       | Only one visible `<main>` per page                   |
| `<section>`                    | A themed group of content, usually with a heading      | "Features", "Pricing"                                |
| `<article>`                    | A **self-contained** piece that makes sense on its own | A blog post, a news story, a comment, a product card |
| `<aside>`                      | Content **related but not central**                    | A sidebar, a related-links box                       |
| `<footer>`                     | Closing content for a page or a section                | Author, copyright, links                             |
| `<figure>` and `<figcaption>`  | A picture, diagram or code with a caption              |                                                      |
| `<time datetime="2026-12-20">` | A date or time in a machine-readable form              |                                                      |
| `<address>`                    | Contact information for the page or article author     |                                                      |
| `<h1>` to `<h6>`               | The outline of headings                                |                                                      |

## Choosing between `section`, `article` and `div`

Ask these questions:

1. **Could this piece be lifted out and still make sense** on another site, in a feed or in an email? Use `<article>`.
2. **Is it a themed chunk of the page that needs a heading?** Use `<section>`.
3. **Is it only a wrapper to help CSS or JavaScript, with no meaning of its own?** Use `<div>`.

`<div>` is not "wrong". It is the right tool when no meaningful element fits. The mistake is using it **when a meaningful one exists**.

## A fuller page layout

```html
<body>
  <header>
    <h1>Trailnotes Cafe</h1>
    <nav aria-label="Main">...</nav>
  </header>

  <main>
    <section>
      <h2>Today's specials</h2>
      <article>
        <h3>Masala dosa</h3>
        <p>Crisp, golden and served with chutney.</p>
      </article>
      <article>
        <h3>Filter coffee</h3>
        <p>Strong and sweet.</p>
      </article>
    </section>

    <aside>
      <h2>Opening hours</h2>
      <p>Every day, 8 am to 10 pm.</p>
    </aside>
  </main>

  <footer>
    <p>&copy; 2026 Trailnotes Cafe</p>
  </footer>
</body>
```

## Use the native element for the job

The same idea applies to small things, such as buttons.

```html
<button type="button">Add to cart</button>
<!-- a real button -->
<div class="btn" onclick="add()">Add to cart</div>
<!-- looks the same, but is not a button -->
```

A real `<button>` gives you for free:

- keyboard focus (you can reach it with **Tab**),
- activation with **Enter** and **Space**,
- the correct role announced by screen readers ("button"),
- a disabled state.

A `<div>` has none of these, so you would have to rebuild them by hand, and many sites get it wrong. A quick test shows the difference in the browser's own properties: a `<button>` has `tabIndex` 0 (it is in the tab order), and a plain `<div>` has `tabIndex` -1 (it is not). The same goes for links: use `<a href>` to **go somewhere**, and `<button>` to **do something**.

## Why it is worth it

- **Accessibility.** Screen readers list _landmarks_ (header, navigation, main, footer) so users can jump to the part they want, and they announce lists, headings and buttons correctly.
- **Search engines** can better understand the structure and importance of your content. (It helps, but it is not a magic ranking switch.)
- **Easier to read and maintain.** `<nav>` tells the next developer more than `<div class="n1">`.
- **Free browser features,** such as reader modes, keyboard behaviour and default styles.
- **Future-proof.** Standard elements keep working as tools improve.

## Common mistakes

- **Replacing everything with `<div>` and `<span>`.**
- **Using elements for their looks:** `<blockquote>` just to indent text, or `<h3>` just for small bold text.
- **Several `<main>` elements** or no `<main>` at all.
- **Using `<section>` as a generic wrapper** with no heading. That is a `<div>`.
- **Marking everything as `<nav>`.** Reserve it for major navigation blocks.
- **Making a link look like a button** (or the reverse) without respecting what each one does.

## Check yourself

1. A comment box on a blog post has the author, date and text, and could be shown on its own in a feed. Which element should wrap one comment?
2. How many visible `<main>` elements should a page have, and what goes inside?
3. When is a `<div>` still the right choice?

## Answers

1. `<article>`, because the comment makes sense on its own. It can sit inside the `<article>` of the blog post.
2. **One.** It holds the content that is special to this page, and not the header, menu or footer that every page repeats.
3. When you need a box only for styling or layout, and no element describes its meaning.
