---
title: Finding and changing page elements
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Until now, your programs wrote into the terminal. Now they will change a **web page**: show a text, change a colour, or add a new line to a list.

## Think of a puppet theatre

The HTML builds the stage and the puppets. JavaScript is the person above who holds the strings. First you **find** the right puppet, then you **pull** a string, and it moves.

The browser turns your HTML into objects that JavaScript can hold. This is called the **DOM** (Document Object Model). Each tag becomes one object.

## In JavaScript

Save this as `index.html` and open it:

```html
<!doctype html>
<html lang="en">
  <body>
    <h1 id="title">Hello</h1>
    <p class="status">Closed</p>
    <ul id="menu"></ul>

    <script>
      const title = document.querySelector("#title");
      title.textContent = "Bean & Cup";

      const status = document.querySelector(".status");
      status.textContent = "Open";
      status.classList.add("open");
    </script>
  </body>
</html>
```

There are two steps, as in the theatre:

1. **Find:** `document.querySelector("#title")` looks for the first element that fits. In the brackets, you write a **CSS selector**, the same as in your CSS file.
2. **Change:** `textContent` is the text inside.

The `<script>` stands at the end of the page. At the top, the elements would not exist yet, and nothing would be found.

## What can you change?

| You want | Write |
| --- | --- |
| Change the text | `element.textContent = "Hi"` |
| Add or remove a class | `element.classList.add("open")`, `.remove("open")` |
| Switch a class on and off | `element.classList.toggle("open")` |
| Change an attribute | `image.src = "tea.jpg"` |
| Hide it | `element.hidden = true` |
| Remove it completely | `element.remove()` |

For the look, change a **class** and let CSS do the rest. Then colours and sizes stay in one place.

## Finding many elements

```js
const items = document.querySelectorAll("li");

for (const item of items) {
  item.classList.add("big");
}
```

`querySelectorAll` finds **all** of them. `querySelector` finds only the first.

## Making something new

A menu from a list. This is something you will do in every app:

```js
const drinks = ["Espresso", "Latte", "Tea"];
const menu = document.querySelector("#menu");

for (const drink of drinks) {
  const item = document.createElement("li");
  item.textContent = drink;
  menu.append(item);
}
```

1. `createElement("li")` makes a new `<li>`. It is not on the page yet.
2. `textContent` puts the text inside.
3. `append` hangs it into the list. Now you can see it.

## The dangerous way: `innerHTML`

You will often see this:

```js
menu.innerHTML = `<li>${drink}</li>`;
```

It is short, but look out! `innerHTML` reads the text **as HTML**. Imagine that a visitor enters this as their name:

```html
<img src="x" onerror="alert('I am in!')" />
```

With `innerHTML`, the browser **runs** the code in it. In this way, strangers can steal data from your other visitors. This attack is called **XSS**.

`textContent` always shows the text as text. So the rule is: **for everything that comes from people, use `textContent`.**

## In TypeScript

A browser cannot run TypeScript, so you need a tool that removes the types. **Vite** does this for you. Create a folder and install it:

```bash
npm init -y
npm install -D vite typescript
```

In `index.html`, you load your file as a module:

```html
<script type="module" src="/src/main.ts"></script>
```

Then you start it with `npx vite` and open the address from the terminal. (A module always waits until the page is ready, so the `<script>` may also stand in the `<head>`.)

### "Perhaps there is no such element"

```ts
const title = document.querySelector("#title");
title.textContent = "Bean & Cup"; // error
```

```text
'title' is possibly 'null'.
```

TypeScript cannot see your HTML. Perhaps there is no `#title`, or you made a typing mistake. In that case, `querySelector` gives you `null`. In JavaScript, you would find this out only when the page breaks.

You can check it with an `if`:

```ts
const title = document.querySelector("#title");

if (title) {
  title.textContent = "Bean & Cup";
}
```

### "What kind of element is it?"

A form field has a `value`. A heading has none. TypeScript wants to know what you have found:

```ts
const field = document.querySelector("#name");
console.log(field?.value); // error
```

```text
Property 'value' does not exist on type 'Element'.
```

Write the kind in angle brackets:

```ts
const field = document.querySelector<HTMLInputElement>("#name");
console.log(field?.value);
```

The most common kinds are:

| Tag | Kind |
| --- | --- |
| `<input>` | `HTMLInputElement` |
| `<button>` | `HTMLButtonElement` |
| `<form>` | `HTMLFormElement` |
| `<ul>` | `HTMLUListElement` |
| Any tag | `HTMLElement` |

Be careful: this is a **promise** from you. TypeScript does not check whether it is true.

### A small helper

In an app, you look for many elements that **must** be there. This little function saves you all the `if`s:

```ts
function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`There is no ${selector} on the page`);
  return element;
}

const menu = find<HTMLUListElement>("#menu");
menu.append("Hello");
```

If an element is missing, you see a clear message at once. The `<T extends Element>` is a **generic**: "give me the kind that I ask for". You will learn about it in a later note. For now, you may simply use this function. We need it in the next project.

## Common mistakes

- **Forgetting the `#` or the dot.** `querySelector("title")` looks for a **tag** called `title`.
- **The script runs too early.** Then everything is `null`.
- **`innerHTML` with text from visitors.**
- **Styling with JavaScript.** `element.style.color = "red"` works, but a class is better.

## Check yourself

1. What are the two steps for changing something on the page?
2. How do you find **all** elements with the class `price`?
3. Why is `textContent` safer than `innerHTML`?
4. TypeScript says "possibly null". What does it want to tell you?

## Answers

1. Find the element, and then change it.
2. `document.querySelectorAll(".price")`.
3. `textContent` shows everything as normal text. `innerHTML` reads it as HTML, so harmful code from a visitor could run.
4. Perhaps the element is not on the page. Check it before you use it.
