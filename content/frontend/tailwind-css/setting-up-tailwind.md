---
title: Setting up Tailwind
reviewed: 2026-12-30
reviewEveryMonths: 6
---

There are two ways to start. The **quick way** takes one minute and is good for playing. The **real way** takes five minutes and is good for every project that you want to keep.

## Think of cooking

The quick way is like a food stall: you get something at once, but you would not open a restaurant with it. The real way is like setting up your own kitchen. It takes a little longer, and after that you can cook every day.

## The quick way: one line in the HTML

Create a file `index.html` and open it in your browser:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Tailwind test</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  </head>
  <body>
    <h1 class="p-8 text-3xl font-bold text-blue-600">Hello, Tailwind!</h1>
  </body>
</html>
```

If the text is big, bold and blue, it works. You can use this file for all the small examples in the next notes.

Use this way **only for learning**. The browser has to create the CSS again on every visit, and that is too slow for a real website.

## The real way: with Vite

**Vite** is a small tool that runs your project while you work and packs it when you are finished. You need [Node.js](https://nodejs.org) (take the LTS version).

**Step 1.** Create a folder and install three packages:

```bash
mkdir coffee-shop
cd coffee-shop
npm init -y
npm install -D vite tailwindcss @tailwindcss/vite
```

**Step 2.** Create the file `vite.config.mjs`. It tells Vite to use Tailwind:

```js
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

**Step 3.** Create the file `src/style.css` with only one line:

```css
@import "tailwindcss";
```

**Step 4.** Create `index.html` and link the CSS file:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Coffee shop</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body>
    <h1 class="p-8 text-3xl font-bold text-blue-600">Hello, Tailwind!</h1>
  </body>
</html>
```

**Step 5.** Start it:

```bash
npx vite
```

The terminal shows an address, usually `http://localhost:5173`. Open it. When you change a class and save, the page changes at once.

Your folder now looks like this:

```text
coffee-shop/
├── index.html
├── package.json
├── vite.config.mjs
├── node_modules/
└── src/
    └── style.css
```

When the site is finished, `npx vite build` creates a folder `dist` with the files for the internet.

## What happens behind the scenes?

1. Tailwind reads your files as **plain text** and looks for words that could be classes.
2. It finds `p-8`, `text-3xl` and so on.
3. It writes CSS **only for those**.

So the CSS file stays small, even though Tailwind knows thousands of classes.

## Get help from your editor

If you use VS Code, install the extension **Tailwind CSS IntelliSense**. It gives you three things:

- It suggests classes while you type.
- It shows the CSS when you point at a class. This is the best way to learn.
- It warns you about some mistakes.

## A surprise: my headings look like normal text

Tailwind starts by removing the browser's own styles. This part is called **Preflight**. After it:

- headings have the same size and weight as normal text,
- lists have no bullets and no space on the left,
- margins are zero,
- images are blocks and never wider than their parent,
- buttons and form fields have no border.

This looks broken at first, but it is useful: you start with a clean table, and every browser looks the same. You decide how big a heading is. (Still use `<h1>`, `<h2>` and so on for the **meaning**.)

## Common mistakes

- **Forgetting the `<link>`** to `style.css`.
- **Using the quick way for a real website.**
- **Opening `index.html` with a double click** in the Vite project. Use the address from the terminal, because Vite has to create the CSS.
- **Mixing versions.** If you see `tailwind.config.js` in a guide, it is for version 3.

## Check yourself

1. Why is the one-line way not good for a real website?
2. What is the only line you need in `style.css`?
3. Your `<h1>` looks like normal text. Is something broken?
4. Tailwind knows thousands of classes. Why is your CSS file still small?

## Answers

1. The browser must create the CSS on every visit. That takes time.
2. `@import "tailwindcss";`
3. No. Preflight removes the browser's own heading styles. Add classes such as `text-3xl font-bold`.
4. Tailwind creates CSS only for the classes that it finds in your files.
