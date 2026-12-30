---
title: What is CSS and how to add it
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**CSS (Cascading Style Sheets)** is the language that controls how a web page **looks**: colours, fonts, spacing, layout and animation. HTML builds the structure of the page, and CSS makes it look good.

## Think of painting and decorating a house

HTML builds the house: walls, rooms, doors. Nobody wants to live in bare concrete, so you paint the walls, choose the floor, arrange the furniture and hang the curtains. That is CSS.

The big idea is that you can **change the whole look without touching the structure**. Repaint the walls, and the rooms stay the same. Change one CSS file, and the colours of an entire website change.

## See the difference

The same HTML, without and with CSS:

```html
<h1>Welcome</h1>
<p>This is my page.</p>
```

With no CSS, the browser shows a large black heading and small black text on white. Now add:

```css
h1 {
  color: darkblue;
  font-size: 48px;
}

p {
  color: gray;
  font-size: 18px;
}
```

The heading becomes dark blue and big, and the paragraph becomes grey. The HTML did not change at all.

## How a CSS rule is written

A CSS file is a list of **rules**. Each rule has a **selector** (what to style) and a **declaration block** (how to style it) in curly braces:

```css
p {
  color: gray;
  font-size: 18px;
}
```

| Part | Name | Meaning |
| --- | --- | --- |
| `p` | **Selector** | Which elements this rule applies to (here, every paragraph) |
| `{ ... }` | Declaration block | Holds the styling instructions |
| `color` | **Property** | What to change |
| `gray` | **Value** | What to change it to |
| `color: gray;` | **Declaration** | A property and its value, ending with a semicolon |

Rules to remember:

- A **colon** separates a property from its value.
- Every declaration ends with a **semicolon**.
- Spaces and line breaks do not matter, but a tidy layout is easier to read.
- A comment is written `/* like this */`, and the browser ignores it.

## Three ways to add CSS to a page

### 1. Inline CSS: inside the tag

```html
<p style="color: red; font-size: 20px;">Hello</p>
```

It works on **one element only**, and it is hard to maintain. Use it only for quick tests.

### 2. Internal CSS: in a `<style>` tag

```html
<head>
  <style>
    p { color: red; }
  </style>
</head>
```

It styles one page. Good for small experiments or a single-page demo.

### 3. External CSS: a separate `.css` file (the best way)

Create a file such as `styles.css`:

```css
p {
  color: red;
}
```

Link it from the `<head>` of every page that needs it:

```html
<head>
  <link rel="stylesheet" href="styles.css" />
</head>
```

This is what real websites do, for three reasons:

- **One file styles many pages.** Change it once, and the whole site updates.
- **Cleaner HTML.** Structure and style stay apart.
- **The browser caches it,** so later pages load faster.

The `href` is a path (see *Links and images* in the HTML point). If the CSS file is in a `css` folder, write `href="css/styles.css"`.

## Why "cascading"?

Several rules can apply to the same element, from different places. The browser needs a way to decide which one wins. The rules **cascade**, like a waterfall, with a clear order of importance. A simple version of it:

- A rule that comes **later** beats an earlier rule of the same weight.
- A **more specific** selector beats a general one.
- **Inline** styles beat style sheets.

```css
p { color: red; }
p { color: blue; }   /* this one comes later, so paragraphs turn blue */
```

The next notes explain this fully (see *Cascade, inheritance and specificity*). For now, remember that CSS is a set of rules that the browser sorts out for you.

## A first complete example

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>My styled page</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <h1>Hello, CSS!</h1>
    <p class="intro">Styling makes the web beautiful.</p>
  </body>
</html>
```

`styles.css`:

```css
body {
  font-family: Arial, sans-serif;
  background-color: #f5f5f5;
}

h1 {
  color: darkblue;
}

.intro {
  color: gray;
  font-size: 20px;
}
```

Open `index.html` in a browser, and you will see a light grey page with a dark blue heading and grey text.

## Your best learning tool: DevTools

Right-click any page and choose **Inspect** (or press F12). The **Styles** panel shows every CSS rule applied to the selected element. You can:

- change values and see the page update **instantly**,
- turn a rule on and off with its tick box,
- see which rules are **crossed out** (overridden by another rule) and which file and line each rule came from.

Changes in DevTools disappear when you reload, so copy the ones you like into your file.

## Common mistakes

- **A missing semicolon.** Two lines join into one broken declaration, so the browser throws away **both**: the line without the semicolon and the line after it.
- **A wrong file path** in `<link>`, so no styles load. Check the Network tab in DevTools for a 404.
- **Typing a property wrong** (`colour`, `font-colour`). CSS silently ignores what it does not understand.
- **Forgetting the dot** before a class name (`intro` instead of `.intro`).
- **Putting everything inline.**
- **Editing a file but looking at a cached page.** Refresh the browser with a hard reload (Ctrl+Shift+R or Cmd+Shift+R).

## Check yourself

1. You change `p { color: red; }` in your CSS file and refresh, but nothing changes. Name three things you would check.
2. Which of the three ways to add CSS should a real site with ten pages use, and why?
3. In `h1 { color: navy; }`, which part is the selector, the property and the value?

## Answers

1. For example: is the `<link>` path right (look for a 404 in the Network tab)? Is the file saved and not an old cached copy? Is there a typing mistake, or does another rule win (look for a crossed-out line in the Styles panel)?
2. An external file. One change updates all ten pages, the HTML stays clean, and the browser downloads the file only once.
3. `h1` is the selector, `color` is the property and `navy` is the value.
