---
title: What is Tailwind CSS?
reviewed: 2026-12-30
reviewEveryMonths: 6
---

**Tailwind CSS** is a big collection of small, ready-made CSS classes. Each class does one small thing: one adds space, one makes text bold, one makes the background blue. You put them together in your HTML, and you write almost no CSS yourself.

You should know basic CSS before you start. Tailwind does not replace that knowledge. It is a **faster way to write the CSS you already know**.

## Think of LEGO bricks

With normal CSS, you form every part yourself, like working with clay. You can make anything, but you start from zero each time.

Tailwind gives you a box of **LEGO bricks**. Each brick is small and simple. You do not make bricks. You choose them and click them together. A house, a car and a tree all come from the same box, so they also fit together well.

## The same button, two ways

**With normal CSS** you invent a name, go to another file and write the rule:

```html
<button class="buy-button">Buy coffee</button>
```

```css
.buy-button {
  padding: 0.5rem 1rem;
  font-weight: 600;
  color: white;
  background-color: blue;
  border-radius: 0.5rem;
}
```

**With Tailwind** you stay in the HTML:

```html
<button class="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white">
  Buy coffee
</button>
```

Read the classes one by one. They are nearly English:

| Class | CSS it creates |
| --- | --- |
| `px-4` | `padding-inline: 1rem` |
| `py-2` | `padding-block: 0.5rem` |
| `font-semibold` | `font-weight: 600` |
| `text-white` | `color: #fff` |
| `rounded-lg` | `border-radius: 0.5rem` |

`bg-blue-600` sets the background to a blue from Tailwind's colour palette.

There is no magic. **Each class is one or two lines of CSS that somebody has written for you.** Such a class is called a **utility class**.

## Why do people like it?

- **You do not have to invent names.** No more `.card-wrapper-inner-2`.
- **You stay in one place.** You see the HTML and its look together.
- **Changes are safe.** If you change the classes of one button, only that button changes. In a big CSS file, one change can break another page.
- **The design stays calm.** You choose from fixed sizes and colours, so you do not end up with 13px here and 14px there.
- **The CSS file stays small.** Tailwind looks at your files and creates only the classes that you really use.

## What do people dislike?

- **The HTML gets long.** A button can have ten classes. You get used to it, and later you will learn how to avoid repeating them.
- **You must learn the names.** After one or two weeks, you know the common ones.
- **It looks strange at first.** Many people dislike it on the first day and like it after the first project.

## "Is this not the same as inline styles?"

It looks similar, but there are three big differences:

| | `style="..."` | Tailwind |
| --- | --- | --- |
| **Hover and focus** | Not possible | `hover:bg-blue-700` |
| **Different screen sizes** | Not possible | `md:flex` |
| **Fixed sizes and colours** | You can type any number | You choose from a good set |

## When should you use it?

Tailwind fits well for websites and apps with your own design, and especially for projects with **components** (React, Vue and similar), because you write the long class list only once.

It is not needed for a very small page. And if you do not know CSS yet, learn that first. Otherwise you will not understand why `items-center` does nothing without `flex`.

## Which version?

These notes use **version 4**, which came out in January 2025. Many tutorials on the internet still show version 3. You recognise them easily: they have a file called `tailwind.config.js` and lines such as `@tailwind base;`. In version 4, you need neither of them.

Version 4 needs a modern browser: Safari 16.4, Chrome 111, Firefox 128 or newer.

## Common mistakes

- **Learning Tailwind instead of CSS.** If you do not know what `justify-content` does, `justify-center` will not help you.
- **Trying to remember all the classes.** Nobody does. Look them up. The common ones stay in your head by themselves.
- **Following an old tutorial** and wondering why nothing works.

## Check yourself

1. What does one utility class do?
2. Which class in the button example makes the corners round?
3. Name one thing that Tailwind classes can do and inline styles cannot.
4. A tutorial tells you to write `@tailwind base;`. What do you know about this tutorial?

## Answers

1. One small thing, usually one or two lines of CSS.
2. `rounded-lg`.
3. They can react to hover and focus, or change with the screen size.
4. It is for version 3 or older. In version 4 you write `@import "tailwindcss";`.
