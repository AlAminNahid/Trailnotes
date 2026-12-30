---
title: CSS variables
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**CSS variables**, officially called **custom properties**, let you store a value once, give it a name, and reuse it everywhere. Change it in one place, and every place that uses it updates. They are the foundation of themes, design systems and dark mode.

## Think of a paint colour code

A house painter writes down "Living room blue: code 4471" once. Every wall, door and skirting that should match uses that code. If the owner later wants a different blue, only the code changes, and everything follows. Variables do this for your website.

## The problem they solve

Without variables, a brand colour is repeated all over a stylesheet:

```css
.button  { background: #3b5bdb; }
.link    { color: #3b5bdb; }
.heading { border-bottom: 2px solid #3b5bdb; }
```

Changing the brand colour means finding and editing every copy, and missing one creates an inconsistency.

## Defining and using a variable

A variable name starts with **two dashes**. You read it with `var()`.

```css
:root {
  --brand: #3b5bdb;
  --radius: 8px;
  --space: 1rem;
}

.button  { background: var(--brand); border-radius: var(--radius); padding: var(--space); }
.link    { color: var(--brand); }
.heading { border-bottom: 2px solid var(--brand); }
```

Now there is one place to change the colour.

- `:root` is the top of the document (the `<html>` element), so variables defined there are available **everywhere**.
- The names are your choice, and they are case-sensitive: `--Brand` and `--brand` are different.
- A variable can hold almost anything: a colour, a length, a font list, even part of a value.

## Fallback values

`var()` takes an optional second value that is used if the variable is not defined:

```css
.card { color: var(--card-text, #222); }
```

## Scope: variables follow the cascade

A variable belongs to the element where it is defined, and **it is inherited** by that element's children. You can **override** it in any part of the page.

```css
:root { --accent: royalblue; }

.warning {
  --accent: crimson;            /* inside .warning, --accent means crimson */
}

.badge { background: var(--accent); }
```

A `.badge` normally has a royal blue background. A `.badge` inside a `.warning` is crimson, and there is no extra rule for it. This lets one component adapt to its surroundings.

## Theming and dark mode

This is the biggest use. Define the colours as variables, and **swap the values** to change the whole theme:

```css
:root {
  --bg: #ffffff;
  --text: #1a1a1a;
  --card: #f4f4f5;
}

/* used when the visitor's device is in dark mode */
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #121212;
    --text: #eeeeee;
    --card: #1e1e1e;
  }
}

body  { background: var(--bg); color: var(--text); }
.card { background: var(--card); }
```

For a theme toggle button, apply the dark values when a class or data attribute is set:

```css
[data-theme="dark"] {
  --bg: #121212;
  --text: #eeeeee;
  --card: #1e1e1e;
}
```

```js
document.documentElement.dataset.theme = "dark";   // switches the whole site
```

(This very roadmap site uses this idea for its light and dark themes.)

## Using variables with `calc()`

```css
:root { --gap: 8px; }

.stack > * + * { margin-top: calc(var(--gap) * 3); }
.page { padding-inline: calc(var(--gap) * 2); }
```

A variable can be a plain number, too:

```css
:root { --columns: 3; }
.grid { grid-template-columns: repeat(var(--columns), 1fr); }
```

## Changing them with JavaScript

Because variables live in CSS, JavaScript can read and change them:

```js
const root = document.documentElement;

root.style.setProperty("--brand", "tomato");                 // change it
const current = getComputedStyle(root).getPropertyValue("--brand");   // read it
```

This is a neat way to link JavaScript logic (a colour picker, a slider, mouse position) to styling without rewriting many rules.

## Variables compared with other tools

- **Preprocessor variables** (such as Sass's `$brand`) are replaced at build time and are fixed in the output. **CSS variables live in the browser,** so they can change at run time, respond to media queries, and be scoped.
- Variables are different from **properties like `color`**: a variable by itself does nothing until you use it with `var()`.

## Limits to know

- You **cannot use a variable inside a media query condition**, such as `@media (min-width: var(--bp))`.
- If a variable is invalid at the time of use (for example, `padding: var(--brand)` where `--brand` is a colour), the declaration becomes invalid, and the property falls back to its default or inherited value. It does not show an error.
- By default, the browser does not know the **type** of a variable, so it cannot animate it smoothly. The `@property` rule registers a type, and then it can:

```css
@property --angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 0deg;
}

.box { background: linear-gradient(var(--angle), navy, teal); transition: --angle 0.5s; }
.box:hover { --angle: 180deg; }     /* the gradient turns smoothly */
```

## Good habits

- Define **global** design values (colours, spacing, radius, fonts) on `:root`.
- Use **meaningful names**: `--color-primary`, `--space-md`, or `--text`. Name colours by **role**, not by value, because `--blue` becomes confusing when the brand turns green.
- Define **component** variables locally (`.button { --button-bg: ... }`) so each component can be customised from outside.
- Keep a short list, and do not make a variable for every number.

## Common mistakes

- **Forgetting the two dashes,** or the `var()` when using it (`color: --brand;` is invalid).
- **Defining a variable on an element** and trying to use it **outside** that element.
- **Typos in names,** which silently give no value.
- **Using values as names:** `--blue-500: red` is confusing.
- **Putting variables only in a media query** without a default.
- **Using a variable in a media query condition.**

## Check yourself

1. Where would you define a variable so it can be used in every rule on the page? And how would you make `--accent` crimson only inside a `.warning` box?
2. What does `color: var(--text, #222)` do when `--text` is not defined?
3. Why is `--color-primary` a better name than `--blue`?
4. Does `@media (min-width: var(--tablet))` work?

## Answers

1. Define it on `:root`. Then write `.warning { --accent: crimson; }`. The new value applies to that box and to everything inside it.
2. It uses the fallback, `#222`.
3. It names the **role**. If the brand colour changes to green, `--color-primary` is still true, but `--blue` is not.
4. No. Variables belong to elements, and a media query condition does not. Write the number itself.
