---
title: "Project: profile card"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A profile card is small, but it needs nearly everything from the CSS basics: selectors, colours, fonts, the box model, units and variables. You do **not** need Flexbox or Grid for it.

## What it does

A card in the middle of the page shows a round photo, a name, a job, a short text, three skills and a button. The button reacts to the mouse and to the keyboard.

```text
        +---------------------------+
        |          (photo)          |
        |        Mina Rahman        |
        |     Frontend developer    |
        |                           |
        |   I build fast and clear  |
        |   websites for schools.   |
        |                           |
        |    HTML   CSS   Design    |
        |                           |
        |      [ Send a message ]   |
        +---------------------------+
```

## What you practise

Linking a style sheet, classes, variables, `box-sizing`, padding and margin, centring with `auto`, `rem`, `border-radius`, `:hover` and `:focus-visible`.

## Plan first

1. **HTML first.** Which part is the heading? Which part is a list?
2. **Then the boxes.** Where do you need padding (inside), and where margin (outside)?
3. **Then the colours.** Write down four: background, card, text and one main colour.

## Build it step by step

1. Write the HTML and check that it makes sense **without** any CSS.
2. Add the `border-box` reset and the variables.
3. Style the page: font, background and text colour.
4. Give the card a width, padding, a background and round corners. Put it in the middle.
5. Style the photo, the text and the skills.
6. Style the button last, with its hover and focus states.

## Hints

- `width: min(100% - 2rem, 22rem)` keeps a small gap on a phone and stops growing at 22rem.
- `margin: 4rem auto` centres a block that has a width.
- `text-align: center` also centres inline and inline-block children, so the skills need nothing more.
- A link has no useful padding while it is `inline`. Use `display: inline-block`.

## One solution

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mina Rahman | Frontend developer</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="card">
      <img class="card-photo" src="mina.jpg" alt="Mina Rahman smiling" width="400" height="400" />
      <h1 class="card-name">Mina Rahman</h1>
      <p class="card-job">Frontend developer</p>
      <p>I build fast and clear websites for schools.</p>
      <ul class="skills">
        <li>HTML</li>
        <li>CSS</li>
        <li>Design</li>
      </ul>
      <a class="button" href="mailto:mina@example.com">Send a message</a>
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
  --page: #eef2f7;
  --surface: #ffffff;
  --text: #1f2937;
  --text-soft: #4b5563;
  --main: #1d4ed8;
  --main-dark: #1e3a8a;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
  color: var(--text);
  background: var(--page);
}

.card {
  width: min(100% - 2rem, 22rem);
  margin: 4rem auto;
  padding: 2rem;
  text-align: center;
  background: var(--surface);
  border: 1px solid #d5dbe5;
  border-radius: 1rem;
}

.card-photo {
  display: inline-block;       /* keeps its size even if the photo is missing */
  width: 7rem;
  height: 7rem;
  border-radius: 50%;
  background: var(--page);      /* seen until the photo loads */
}

.card-name {
  margin: 1rem 0 0;
  font-size: 1.5rem;
  line-height: 1.2;
}

.card-job {
  margin: 0.25rem 0 1rem;
  color: var(--text-soft);
}

.skills {
  margin: 1.5rem 0;
  padding: 0;
  list-style: none;
}

.skills li {
  display: inline-block;
  margin: 0.25rem;
  padding: 0.25rem 0.75rem;
  font-size: 0.875rem;
  background: var(--page);
  border-radius: 999px;
}

.button {
  display: inline-block;
  padding: 0.75rem 1.5rem;
  font-weight: 700;
  text-decoration: none;
  color: white;
  background: var(--main);
  border-radius: 0.5rem;
}

.button:hover {
  background: var(--main-dark);
}

.button:focus-visible {
  outline: 3px solid var(--main-dark);
  outline-offset: 3px;
}
```

Use your own square photo as `mina.jpg`. Without one, you see the `alt` text in a grey circle.

## Look at it again

- All the colours are in **one place**. Change `--main` and `--main-dark`, and you have a different card.
- Every selector is a single class, so no rule has to fight another.
- `outline-offset` leaves a small gap between the button and the focus ring. Without it, the dark ring would be hard to see next to the blue button.
- The button is a link, because it **goes** somewhere (to the mail program). An action on the page would be a `<button>`.

## Check it

- [ ] Make the window 320px wide. Is there still a gap on both sides, and nothing is cut off?
- [ ] Press Tab. Is the focus clearly visible?
- [ ] Zoom to 200%. Does everything still fit?
- [ ] Give the person a very long name. What happens?
- [ ] Look at the box model of the card in DevTools. Can you explain every number?

## Make it better

1. Make a second version of the card with other colours. Change only variables, in a class such as `.card-green`.
2. Use a photo that is **not** square. Which property stops it from being stretched? (See *Images and icons in CSS*.)
3. After *Flexbox* and *CSS Grid*, put three cards next to each other.
