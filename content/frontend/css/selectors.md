---
title: Selectors
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **selector** is the part of a CSS rule that says **which elements to style**. Writing good selectors is the core skill of CSS: you pick exactly the things you mean, and nothing else.

## Think of addressing a letter

You can address a letter to "everyone", to "all the students", to "Class 5B", to "Asha in Class 5B", or to "the student sitting next to Ravi". Each address picks a different group of people. Selectors work the same way. Some pick everything, some pick a type of element, some pick a named group, and some pick by position or relationship.

## The basic selectors

### The universal selector: `*`

Picks **every** element.

```css
* {
  margin: 0;
}
```

Often used for a quick reset at the top of a style sheet.

### The type (element) selector

Picks every element of that tag name.

```css
h1 { color: navy; }
p  { line-height: 1.5; }
```

### The class selector: `.name`

Picks every element that has that class. A class is a name you invent and add to HTML with the `class` attribute. A class starts with a **dot** in CSS.

```html
<p class="note">Remember this.</p>
<p>A normal paragraph.</p>
<p class="note">Another note.</p>
```

```css
.note {
  background: lightyellow;
}
```

Classes are the **main tool** of CSS. They can be reused on many elements, and one element can have several classes (`class="note big"`).

### The ID selector: `#name`

Picks the one element with that `id`. It starts with a **hash**.

```html
<h1 id="page-title">Welcome</h1>
```

```css
#page-title {
  text-align: center;
}
```

IDs must be unique on a page. In everyday styling, prefer **classes**, because IDs are very strong (see *Cascade, inheritance and specificity*) and are hard to override.

### Grouping: the comma

Apply the same rules to several selectors by separating them with commas.

```css
h1, h2, h3 {
  font-family: Georgia, serif;
}
```

## Combinators: selecting by relationship

These pick elements based on **where they sit** relative to other elements.

| Selector | Name | Picks |
| --- | --- | --- |
| `div p` | Descendant (a space) | Every `p` **anywhere inside** a `div` |
| `div > p` | Child | Only `p` elements that are **direct children** of a `div` |
| `h2 + p` | Adjacent sibling | The **first `p` right after** an `h2` |
| `h2 ~ p` | General sibling | **All `p` siblings** that come after an `h2` |

```html
<div class="card">
  <p>Direct child</p>
  <section>
    <p>Grandchild</p>
  </section>
</div>
```

```css
.card p     { color: blue; }   /* both paragraphs */
.card > p   { color: red; }    /* only the direct child */
```

## Attribute selectors

Pick elements by their attributes:

```css
input[type="text"]   { border: 1px solid gray; }     /* has this exact value */
a[href^="https"]     { color: green; }               /* value starts with */
a[href$=".pdf"]      { font-weight: bold; }          /* value ends with */
a[target]            { text-decoration: underline; } /* has the attribute at all */
```

## Combining selectors

You can join the parts with no space to require **all** of them on the same element:

```css
p.note       { }   /* a p that also has the class "note" */
div.card.big { }   /* a div with both classes */
a:hover      { }   /* a link while the mouse is over it (see Pseudo-classes) */
```

Notice the difference a space makes:

```css
.card .title   { }   /* a .title INSIDE a .card */
.card.title    { }   /* one element that is BOTH .card and .title */
```

## A fuller example

```html
<nav class="menu">
  <a href="/">Home</a>
  <a href="/about">About</a>
  <a href="https://example.com">Partner</a>
</nav>
<h2>News</h2>
<p>First paragraph after the heading.</p>
<p>Second paragraph.</p>
```

```css
.menu a { padding: 8px; }               /* all links inside the menu */
.menu a[href^="https"] { color: green; }/* only the external link */
h2 + p { font-weight: bold; }           /* only the first paragraph after the h2 */
```

## Writing good selectors

- **Prefer classes.** They are flexible and not too strong.
- **Name by purpose, not by look.** `.warning` is better than `.red-box`, because the colour may change.
- **Keep selectors short.** `.card-title` is better than `body div.main section ul li a`, which breaks as soon as the HTML changes.
- **Avoid styling by IDs** and avoid `!important`.
- **Use hyphens** in names (`main-menu`), which is the common habit.
- Check in DevTools that the selector matches what you expect. In the Console, `document.querySelectorAll(".card > p")` uses the same selector syntax and shows what it picks.

## Common mistakes

- **A missing dot or hash.** `note { }` selects `<note>` tags, not the class.
- **Adding a space by accident** and changing the meaning (`.card .title` against `.card.title`).
- **Over-long selectors** that depend on the exact page structure.
- **Using the same ID twice.**
- **Mixing up `>` and a space.** A space means any depth, and `>` means direct child only.

## Check yourself

1. What is the difference between `div p` and `div > p`? Which one would colour a paragraph that sits inside a `section` inside a `div`?
2. What do `.card .title` and `.card.title` select?
3. Write a selector for every link that ends in `.pdf`.

## Answers

1. `div p` matches a `p` at **any depth** inside a `div`. `div > p` matches only **direct children**. Only `div p` colours the paragraph in the `section`.
2. `.card .title` selects a `.title` **inside** a `.card`. `.card.title` selects one element that has **both** classes.
3. `a[href$=".pdf"]`. The `$=` means "ends with".
