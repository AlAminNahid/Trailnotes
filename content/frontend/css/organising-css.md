---
title: Organising CSS
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Writing CSS is easy. Writing CSS that you can still **change without fear** after a year is harder. As a project grows, rules start to fight, nobody dares to delete anything, and a small change breaks another page. A few simple agreements prevent this.

## Think of a shared kitchen

In a kitchen used by five people, everything works as long as each thing has **its place** and **a label**. When everyone puts things anywhere, you buy a second salt because you cannot find the first, and nobody throws away the old jar because it might belong to someone. A style sheet without order goes the same way.

## Why CSS gets messy

- **Everything is global.** A rule for `.title` changes every `.title` on every page.
- **Order matters.** The same rule can win in one place and lose in another.
- **Nothing warns you.** CSS has no error message for "this rule is never used".

So the answer is mostly **discipline**: clear names, low specificity and a fixed order.

## 1. Order the styles from general to specific

```css
/* 1. Settings:   variables */
/* 2. Reset:      remove browser surprises */
/* 3. Base:       plain elements such as body, h1, a */
/* 4. Layout:     the skeleton of the page */
/* 5. Components: buttons, cards, menus */
/* 6. Utilities:  small helpers that must win */
```

General rules come first, and special ones come later. The cascade then works **for** you.

In a small project this is one file with comments. In a larger one, make a file for each part:

```text
styles/
├── settings.css
├── reset.css
├── base.css
├── layout.css
├── components/
│   ├── button.css
│   └── card.css
└── utilities.css
```

Cascade layers make the order official (see *Modern CSS*). Write the list once, at the very top. After that, the order of the files does not matter any more:

```css
@layer reset, base, layout, components, utilities;

@layer components {
  .button { padding: 0.75rem 1.25rem; }
}

@layer utilities {
  .text-center { text-align: center; }
}
```

If you use layers, put **all** your rules in them. A rule outside every layer beats all of them.

Your build tool normally joins the files. Without a build tool, use several `<link>` elements. `@import` inside a CSS file works too, but the browser finds the files one after another, which is slower.

## 2. A small reset

Browsers have their own default styles. A reset removes the few that cause trouble:

```css
*, *::before, *::after { box-sizing: border-box; }

body { margin: 0; line-height: 1.6; }

img, svg, video { display: block; max-width: 100%; }
img, video { height: auto; }

input, button, textarea, select { font: inherit; }

h1, h2, h3, p { overflow-wrap: break-word; }
```

`font: inherit` is easy to forget. Without it, form fields use a small font of their own and not the font of your page.

Keep the reset short. If you remove everything, you must build everything again, including useful things such as list bullets.

## 3. Name your classes with a system: BEM

**BEM** stands for **B**lock, **E**lement, **M**odifier. It is the best-known naming system:

| Part | Written | Meaning | Example |
| --- | --- | --- | --- |
| **Block** | `.card` | A part that stands on its own | A card |
| **Element** | `.card__title` | A piece of that block | The title of the card |
| **Modifier** | `.card--featured` | A different version | A card that stands out |

```html
<article class="card card--featured">
  <h2 class="card__title">Pro plan</h2>
  <p class="card__text">For teams.</p>
</article>
```

```css
.card { padding: 1.5rem; border: 1px solid #ddd; }
.card__title { margin: 0; font-size: 1.25rem; }
.card--featured { border-color: royalblue; }
```

What you gain:

- **The name tells you where it belongs.** `.card__title` cannot be confused with the title of a page.
- **Every selector is one class.** All scores are equal (0,1,0), so nothing has to fight.
- **You can search for it.** If `card__text` appears in no HTML file, you can delete it.

An element belongs to the **block**, not to its parent element. Write `.card__link`, never `.card__header__link`.

You do not have to use BEM. What matters is that the whole team uses **one** system.

## 4. Keep specificity low and flat

```css
/* fragile: depends on the HTML and is hard to override */
#page .content div ul li a { color: royalblue; }

/* strong enough, and easy to change */
.article-link { color: royalblue; }
```

Style with classes. Keep IDs for links and labels. If you need `!important`, first ask why the other rule is so strong. The one accepted place for it is a utility that must always win, such as `[hidden]`.

## 5. Build components that can be customised

Give the component variables with defaults. A new version then changes only the values:

```css
.button {
  --button-bg: royalblue;
  --button-text: white;

  padding: 0.75rem 1.25rem;
  border: none;
  border-radius: 8px;
  background: var(--button-bg);
  color: var(--button-text);
}

.button--danger { --button-bg: crimson; }
.button--quiet  { --button-bg: transparent; --button-text: royalblue; }
```

Two rules keep a component reusable:

- **It does not decide its own place.** No outer margin and no fixed width. The layout around it does that.
- **It does not know its page.** `.sidebar .button { ... }` is a warning sign. Make a modifier.

## 6. Write down your design values

```css
:root {
  --color-primary: royalblue;
  --color-text: #222;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 1rem;
  --space-4: 2rem;

  --radius: 8px;
}
```

These are called **design tokens**. With a short list of sizes, the page looks calm, because the same distances come back again and again. Without one, you soon find 13px, 14px and 15px next to each other.

## What about tools?

You will meet these names at work. They solve the same problems in other ways:

| Tool | Its idea |
| --- | --- |
| **Sass** | A language that becomes CSS. It brought variables and nesting before CSS had them |
| **CSS Modules** | Makes each class name unique to one file, so names cannot collide |
| **Tailwind CSS** | Many tiny ready-made classes that you combine in the HTML |

Learn plain CSS first. Each of these tools produces CSS, and when something looks wrong, you must understand the result.

## From experience

- **Delete old CSS together with old HTML.** Later, nobody will know whether it is still needed.
- **Copying twice is fine. The third time, make a component.** If you share too early, you build the wrong thing.
- **Improve step by step.** Do not rewrite an old style sheet in one go. Clean up the part you are working on.
- **Use a formatter** such as Prettier. Then nobody argues about spaces.

## Common mistakes

- **Names that describe the look,** such as `.blue-box`. What happens when it becomes green?
- **Adding new rules at the end of the file** because that "always wins".
- **Deep nesting** that copies the HTML structure.
- **One huge file with no sections.**
- **Mixing two naming systems.**

## Check yourself

1. In which order do you put components, reset, utilities and base styles? Why?
2. Write BEM names for a menu, a link in that menu, and a dark version of the menu.
3. Why should a card not have its own `margin-bottom`?
4. A teammate fixes a colour with `#main .box .title { color: red !important; }`. What do you suggest?

## Answers

1. Reset, base, components, utilities. The styles go from general to specific, so the later and more special rules can override the earlier ones.
2. `.menu`, `.menu__link` and `.menu--dark`.
3. The space depends on where the card is used. In a grid, `gap` does the job, and a margin would be added to it. Let the parent decide.
4. Find out which rule wins at the moment and why. Then use one clear class, such as `.box__title--warning`, and make the other selector weaker if it is too strong.
