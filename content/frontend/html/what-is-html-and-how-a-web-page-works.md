---
title: What is HTML and how a web page works
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**HTML (HyperText Markup Language)** is the language that describes the **structure and content** of a web page: what is a heading, what is a paragraph, where the images go, which words are a link. Every web page you have ever opened, from a tiny blog to a huge shopping site, is built on HTML.

## Think of the skeleton of a house

A house has a skeleton of walls, rooms and doors. Then it gets paint and furniture, and finally electricity makes the lights and fans work. A web page has three layers like this:

| Layer | Language | Job | House |
| --- | --- | --- | --- |
| **Structure** | HTML | What is on the page | Walls, rooms, doors |
| **Style** | CSS | How it looks | Paint, furniture |
| **Behaviour** | JavaScript | What it does when you interact | Electricity |

HTML comes first, because there must be a house before you can paint it. It is also the easiest of the three to start with.

## What does the name mean?

- **Hypertext** means text with **links** to other text. Clicking a link to jump to another page is what made the web a "web".
- **Markup** means you **mark up** plain text with labels that say what each part is. Compare it to a teacher using a highlighter and writing "Heading" and "Definition" in the margin of a book.
- **Language** is a small set of agreed rules. HTML is **not** a programming language: it has no loops or calculations. It only describes content.

## How a web page reaches you

When you type an address into the browser and press Enter, roughly this happens:

```text
1. Your browser finds the server that holds the website (using an address lookup called DNS).
2. It sends a request:   "please give me this page".
3. The server replies with an HTML file (plus, later, CSS, JavaScript, images).
4. The browser reads the HTML from top to bottom and builds a tree of the page, called the DOM.
5. It then fetches the other files the HTML points to, and paints the page on your screen.
```

The browser is a **translator**: it reads the HTML text and turns it into the visual page you see. You can see the real HTML of any page: right-click and choose **Inspect**, or press **F12**.

## Your first HTML file

Create a file called `index.html` and write:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My first page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my first web page.</p>
  </body>
</html>
```

Open the file in a browser (double-click it). You will see a big heading and a paragraph, and the browser tab will say "My first page".

This is the standard skeleton, often called **boilerplate**. Every page begins like this:

| Part | What it does |
| --- | --- |
| `<!DOCTYPE html>` | Tells the browser "this is a modern HTML5 page". Always the very first line. |
| `<html lang="en">` | The root of the page. `lang` says the page language, which helps screen readers and search engines. |
| `<head>` | Information **about** the page. Nothing inside it is shown on the page itself. |
| `<meta charset="UTF-8" />` | The character set, so letters in any language (and emoji) display correctly. |
| `<meta name="viewport" ... />` | Makes the page behave properly on phones. |
| `<title>` | The text on the browser tab, and the title in search results. |
| `<body>` | Everything you **see** on the page. |

## Tags, elements and attributes

HTML is written with **tags** in angle brackets. Most come in pairs:

```html
<p class="intro">Hello there</p>
```

- `<p>` is the **opening tag** and `</p>` is the **closing tag** (it has a slash).
- The opening tag, the content and the closing tag together are an **element**.
- `class="intro"` is an **attribute**. It gives extra information about the element and is always written inside the opening tag as `name="value"`.

Some elements have **no content**, so they have no closing tag. These are called **void elements**: `<img>`, `<br>`, `<hr>`, `<input>`, `<meta>`, `<link>`.

```html
<img src="cat.jpg" alt="A sleeping cat" />
<br />
```

Elements can sit **inside** other elements. This is called **nesting**, and it must be done in the right order, like boxes inside boxes:

```html
<p>This is <strong>very</strong> important.</p>   <!-- correct -->
<p>This is <strong>very</p></strong>              <!-- wrong: the tags cross over -->
```

Because elements nest, a page is really a **tree**:

```text
html
├── head
│   ├── meta
│   └── title
└── body
    ├── h1
    └── p
        └── strong
```

The browser builds exactly this tree (the DOM), and CSS and JavaScript later use it to find and change parts of the page.

## Comments

A comment is a note for humans. The browser ignores it, and it does not appear on the page.

```html
<!-- TODO: add the contact section -->
```

Use comments to explain tricky parts, or to temporarily switch off a piece of code.

## Good to know

- **Browsers are forgiving.** If you forget a closing tag, the browser guesses what you meant. You will not see an error message, so mistakes can hide. Close your tags.
- **Extra spaces and blank lines are squashed into one space.** Writing five spaces or pressing Enter in the middle of a paragraph does not change how it looks. You need other elements (such as `<br>` or separate `<p>` elements) to control breaks.
- **Tag names are not case-sensitive** (`<P>` works), but everyone writes them in **lowercase**. Follow that habit.
- **Indent** nested elements with two or four spaces, so you can see the structure.
- **File names:** use the `.html` extension, lowercase letters and hyphens (`about-us.html`). The home page is traditionally `index.html`.

## Tools to get started

- **VS Code**, a free code editor.
- The **Live Server** extension, which reloads the browser each time you save.
- **Emmet**, built into VS Code. Type `!` and press **Tab** in an empty `.html` file, and it writes the whole boilerplate for you. Typing `p` then Tab gives `<p></p>`.
- **Browser DevTools** (F12) to inspect any page and to see mistakes.

## Common mistakes

- **Forgetting `<!DOCTYPE html>`,** which can put the browser in an old "quirks mode".
- **Putting visible content in `<head>`** or page information in `<body>`.
- **Crossing tags** (`<b><i>text</b></i>`) instead of nesting them.
- **Using a different quote style or leaving quotes out** of attribute values. Always write `name="value"`.
- **Thinking HTML controls the look.** Colours, fonts and layout are CSS's job. HTML says *what* things are.

## Check yourself

1. In `<a href="https://example.com">Visit</a>`, which part is the element, the attribute and the content?
2. What does HTML do, and what do CSS and JavaScript do?
3. A friend writes `<p>Hello <strong>world</p></strong>`. What is wrong?

## Answers

1. The **element** is the whole thing, from `<a` to `</a>`. The **attribute** is `href="https://example.com"`. The **content** is `Visit`.
2. HTML gives the page its structure and meaning. CSS decides how it looks. JavaScript makes it react and change.
3. The tags cross each other. The one opened last must be closed first: `<p>Hello <strong>world</strong></p>`.
