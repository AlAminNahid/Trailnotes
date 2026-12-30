---
title: Lists
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **list** groups related items together. HTML has three kinds: **unordered** lists (bullets), **ordered** lists (numbers) and **description** lists (a term and its meaning). Lists are used everywhere, including menus, steps, search results and features.

## Think of a shopping list and a recipe

A shopping list is **unordered**: milk, eggs and bread can be bought in any order, so each gets a bullet. A recipe is **ordered**: step 1 comes before step 2, so the steps are numbered. A glossary at the back of a book is a **description list**: each word is followed by its meaning.

## Unordered list: `<ul>`

```html
<ul>
  <li>Milk</li>
  <li>Eggs</li>
  <li>Bread</li>
</ul>
```

`<ul>` is the list, and each `<li>` (list item) is one bullet. Use it whenever the **order does not matter**.

## Ordered list: `<ol>`

```html
<ol>
  <li>Boil the water</li>
  <li>Add the tea</li>
  <li>Wait three minutes</li>
</ol>
```

The browser numbers the items automatically. If you insert a new step, the numbers update by themselves.

Useful attributes:

```html
<ol start="5">      <!-- begin counting at 5 -->
<ol reversed>       <!-- count down: 3, 2, 1 -->
<ol type="A">       <!-- A, B, C ... (also a, I, i) -->
```

You can also set the value of a single item with `<li value="10">`.

## Description list: `<dl>`

For pairs of a **term** and its **description**:

```html
<dl>
  <dt>HTML</dt>
  <dd>The language that gives a web page its structure.</dd>

  <dt>CSS</dt>
  <dd>The language that styles a web page.</dd>
</dl>
```

- `<dt>` is the **term** (description term).
- `<dd>` is its **description**.

Use it for glossaries, FAQs and "label: value" details, such as a product's specifications.

## Nested lists

A list can live **inside a list item**, which gives sub-points. The inner `<ul>` goes inside the `<li>`, not between two items:

```html
<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
      <li>Mango</li>
    </ul>
  </li>
  <li>Vegetables</li>
</ul>
```

## Changing the bullets

Bullets and numbers are a matter of style, so you change them with CSS (not with HTML attributes):

```css
ul { list-style-type: square; }    /* square bullets */
ul.plain { list-style: none; padding: 0; }   /* no bullets at all */
ol { list-style-type: upper-roman; }
```

The values you may meet include `disc` (the default), `circle`, `square`, `decimal`, `lower-alpha` and `none`. On the web, CSS reference pages (such as MDN) list them all.

## Navigation menus are lists too

Almost every menu on the web is a list of links, because a menu is a group of related items:

```html
<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/about">About</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>
```

With CSS, this plain list is turned into a horizontal menu bar. Using a list gives screen readers the information "a list of 3 items", which helps users.

## Rules to remember

- A `<ul>` or `<ol>` should contain **only `<li>` elements** as its direct children.
- Everything inside a list item can be anything: text, links, images, even another list.
- Choose the list by **meaning**: does the order matter? Numbers. Does it not? Bullets.

## Common mistakes

- **Typing bullets or numbers by hand** (`1.`, `-`) in a paragraph, instead of a real list.
- **Placing a `<ul>` directly inside another `<ul>`** with no `<li>` between them.
- **Using `<br>` to separate list-like lines.**
- **Using an ordered list when order does not matter,** or the other way round.
- **Removing the bullets with HTML.** Use CSS.

## Check yourself

1. Which type of list would you use for (a) the steps to reset a password, (b) the features of a phone, and (c) a glossary of terms?
2. You want a second list inside the item "Fruit". Where does the inner `<ul>` go?
3. Why is a navigation menu often written as a `<ul>`?

## Answers

1. (a) `<ol>`, because the order matters. (b) `<ul>`, because it does not. (c) `<dl>`, because each term has a description.
2. Inside the `<li>` of "Fruit", before its closing `</li>`. Only `<li>` elements may be direct children of a `<ul>` or `<ol>`.
3. A menu is a list of links. The markup groups them, and a screen reader can say how many there are. CSS removes the bullets.
