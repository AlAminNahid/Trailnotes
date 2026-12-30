---
title: "Project: responsive navigation and hero"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The top of a page decides the first impression. You will build a header that stays at the top, a menu that fits on every screen, and a large picture area with a title, called the **hero**. The phone menu opens with a button and needs **no JavaScript**.

## What it does

| On a phone | From 700px |
| --- | --- |
| Logo and a "Menu" button | Logo, and all the links in one row |
| The button opens a panel with the links | There is no button |
| The hero text uses the full width | The hero text is limited and easy to read |

## What you practise

Flexbox, sticky positioning, mobile-first media queries, `clamp()`, layered backgrounds, the `popover` attribute and a skip link.

## Plan first

Draw both versions on paper: the narrow one and the wide one. The HTML must be **the same** for both. Ask yourself: what is the simple version, and what does the wide screen add?

## Build it step by step

1. Write the HTML: skip link, header, menu and hero.
2. Style the narrow version. Do not write a media query yet.
3. Give the menu the `popover` attribute and the button `popovertarget`. The menu now opens and closes by itself.
4. Style the open menu.
5. Add **one** media query that shows the links in a row and hides the button.
6. Style the hero.
7. Test with the keyboard.

## Hints

- A popover that is closed has `display: none` from the browser. In the wide layout, your own `display: flex` shows it all the time.
- The browser gives a popover a border, padding, a background and a fixed position. In the wide layout you must reset these.
- `scroll-padding-top` keeps headings from hiding under the sticky header.

## One solution

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hill Walks | Guided walks for everyone</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="site-header">
      <a class="logo" href="/">Hill Walks</a>
      <button class="menu-button" type="button" popovertarget="menu">Menu</button>
      <nav class="menu" id="menu" aria-label="Main" popover>
        <a href="#walks">Walks</a>
        <a href="#guides">Guides</a>
        <a href="#prices">Prices</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>

    <main id="main">
      <section class="hero">
        <div class="hero-text">
          <h1>See the hills with someone who knows them</h1>
          <p>Small groups, friendly guides and a hot lunch at the top.</p>
          <a class="button" href="#walks">Find a walk</a>
        </div>
      </section>

      <section class="section" id="walks">
        <h2>Walks</h2>
        <p>Choose a short walk of two hours or a full day.</p>
      </section>
      <section class="section" id="guides">
        <h2>Guides</h2>
        <p>All our guides know first aid and the local paths.</p>
      </section>
      <section class="section" id="prices">
        <h2>Prices</h2>
        <p>Walks start at 15 euros. Children walk for free.</p>
      </section>
      <section class="section" id="contact">
        <h2>Contact</h2>
        <p>Write to <a href="mailto:hello@example.com">hello@example.com</a>.</p>
      </section>
    </main>
  </body>
</html>
```

`styles.css`:

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}

:root {
  --dark: #12372a;
  --light: #ffffff;
  --accent: #fbbf24;
  --header-height: 4rem;
}

html {
  scroll-padding-top: calc(var(--header-height) + 1rem);
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: #1f2937;
}

:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}

.skip-link {
  position: absolute;
  z-index: 20;
  top: 0.5rem;
  left: 0.5rem;
  padding: 0.75rem 1rem;
  color: var(--dark);
  background: var(--light);
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: translateY(0);
}

/* Header, narrow version */

.site-header {
  position: sticky;
  z-index: 10;
  top: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: var(--header-height);
  padding: 0.5rem 1rem;
  color: var(--light);
  background: var(--dark);
}

.logo {
  font-size: 1.25rem;
  font-weight: 700;
  color: inherit;
  text-decoration: none;
}

.menu-button {
  padding: 0.5rem 1rem;
  font: inherit;
  color: inherit;
  background: transparent;
  border: 2px solid currentColor;
  border-radius: 0.5rem;
}

.menu {
  position: fixed;
  inset: var(--header-height) 0 auto 0;
  width: 100%;
  margin: 0;
  padding: 0.5rem;
  color: var(--light);
  background: var(--dark);
  border: none;
}

.menu a {
  display: block;
  padding: 0.75rem;
  color: inherit;
  text-decoration: none;
}

.menu a:hover {
  text-decoration: underline;
}

/* Header, wide version */

@media (min-width: 700px) {
  .menu-button {
    display: none;
  }

  .menu {
    position: static;
    display: flex;
    gap: 0.5rem;
    width: auto;
    padding: 0;
  }
}

/* Hero */

.hero {
  display: grid;
  align-items: center;
  min-height: 70dvh;
  padding: 3rem 1rem;
  color: var(--light);
  background:
    linear-gradient(rgb(0 0 0 / 55%), rgb(0 0 0 / 55%)),
    url("hills.jpg") center / cover no-repeat,
    var(--dark);
}

.hero-text {
  width: min(100%, 60rem);
  margin-inline: auto;
}

.hero h1 {
  max-width: 18ch;
  margin: 0;
  font-size: clamp(2rem, 1.25rem + 4vw, 4rem);
  line-height: 1.1;
  text-wrap: balance;
}

.hero p {
  max-width: 45ch;
  font-size: 1.125rem;
}

.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  font-weight: 700;
  color: var(--dark);
  text-decoration: none;
  background: var(--accent);
  border-radius: 0.5rem;
}

.button:hover {
  background: #fcd34d;
}

.section {
  width: min(100% - 2rem, 60rem);
  margin-inline: auto;
  padding-block: 3rem;
}

.section a:focus-visible {
  outline-color: var(--dark);
}
```

Use any wide landscape photo as `hills.jpg`. Without it, the hero is dark green, and the text is still readable.

## Look at it again

- **The popover does the hard work.** It opens and closes, it closes with Esc or a click outside, and it tells screen readers whether it is open.
- **The hero is safe without its photo.** `var(--dark)` is the lowest layer, then comes the photo, then the dark gradient that keeps the text readable.
- **There is only one media query.** The hero needs none, because `clamp()` and `min()` adapt to the width by themselves.
- **`min-height`, not `height`.** If the text is long or the visitor zooms, the hero grows.
- In the wide version, the menu is a popover that never opens. It is simply always visible.

## Check it

- [ ] Reload and press Tab once. Does the skip link appear?
- [ ] On a narrow screen, can you open the menu with Enter and close it with Esc?
- [ ] Click "Prices". Is the heading visible **below** the header?
- [ ] Drag the window slowly from 320px to 1400px. Does anything break in between?
- [ ] Rename the photo. Can you still read the text?

One small thing to know: if you tap a link to a part of the same page, the phone menu stays open until you tap outside it. Links to other pages do not have this problem. When you learn JavaScript, you can close the menu with `hidePopover()`.

## Make it better

1. Show which page is active. Add `aria-current="page"` to one link and style it with `.menu a[aria-current="page"]`.
2. Replace the word "Menu" with an SVG icon **and** keep the word. Then try only the icon. What must you add?
3. Let the menu fade in, with `@starting-style` (see *Transitions and transforms*).
