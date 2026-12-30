---
title: "Project: landing page with dark mode"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

This is the final HTML and CSS project. You will build a complete landing page for a small app: header, hero, features, a customer quote, questions and answers, a sign-up form and a footer. It works on every screen, in light and dark mode, and with the keyboard. Take your time. A few evenings are normal.

## What it does

- It introduces a fictional plant app called **Leafy**.
- It follows the light or dark setting of the device.
- The questions open and close without JavaScript.
- The email field checks the address and shows an error at the right moment.
- Motion is small, and people who have asked for less motion do not get any.

## What you practise

Everything: semantic HTML, a design with variables, layers, Grid and Flexbox, `light-dark()`, `<details>`, `:user-invalid`, transitions and an organised style sheet.

## Plan first

1. **Content:** write all the texts first, in a plain document. A design made for real words is a better design.
2. **Structure:** choose an element for each part.
3. **Design values:** colours for light **and** dark, five sizes of space, one corner radius.
4. **Order of the CSS:** `reset, base, layout, components`.

## Build it step by step

1. Write the complete HTML and read it in the browser without CSS. Does it make sense?
2. Add the layers, the variables, the reset and the base styles.
3. Build one part after the other from top to bottom, the narrow version first.
4. Switch to dark mode in DevTools after **every** part, not only at the end.
5. Add hover, focus and motion last.
6. Go through the checklist below.

## Hints

- To try dark mode, open DevTools, press Ctrl+Shift+P (Cmd+Shift+P on a Mac), type "dark" and choose the option that emulates `prefers-color-scheme: dark`.
- A colour that is good on white is often too dark on black. The main colour needs **two** values.
- Do not use pure black and pure white in dark mode. Slightly softer colours are easier on the eyes.

## One solution

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Leafy | Never forget to water a plant again</title>
    <meta name="description" content="Leafy reminds you to water your plants at the right time. Free for up to ten plants." />
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#101613" media="(prefers-color-scheme: dark)" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to main content</a>

    <header class="container site-header">
      <a class="logo" href="/">Leafy</a>
      <nav class="site-nav" aria-label="Main">
        <a href="#features">Features</a>
        <a href="#questions">Questions</a>
        <a href="#sign-up">Sign up</a>
      </nav>
    </header>

    <main id="main">
      <section class="container hero">
        <div>
          <h1>Never forget to water a plant again</h1>
          <p class="lead">Leafy learns what your plants need and reminds you on the right day.</p>
          <a class="button" href="#sign-up">Start for free</a>
        </div>
        <svg class="hero-picture" viewBox="0 0 200 200" aria-hidden="true">
          <path class="leaf" d="M100 130C60 120 40 85 45 40c40 5 65 35 55 90Z" />
          <path class="leaf" d="M100 130c0-45 20-75 60-80 0 45-20 75-60 80Z" />
          <path class="pot" d="M60 130h80l-10 50H70Z" />
        </svg>
      </section>

      <section class="container section" id="features">
        <h2>Why people like Leafy</h2>
        <ul class="features">
          <li class="card">
            <h3>Smart reminders</h3>
            <p>In a hot week, Leafy reminds you earlier. In winter, it waits.</p>
          </li>
          <li class="card">
            <h3>Knows 4,000 plants</h3>
            <p>Take a photo, and Leafy finds the name and the right care.</p>
          </li>
          <li class="card">
            <h3>Shared with your home</h3>
            <p>Everyone sees who has watered the plants, so nobody does it twice.</p>
          </li>
        </ul>
      </section>

      <section class="section quote-band">
        <figure class="container quote">
          <blockquote>
            <p>My fern has been alive for a year. This has never happened before.</p>
          </blockquote>
          <figcaption>Asha, owner of one fern</figcaption>
        </figure>
      </section>

      <section class="container section" id="questions">
        <h2>Questions and answers</h2>
        <details name="faq">
          <summary>Is Leafy really free?</summary>
          <p>Yes, for up to ten plants. After that, it costs 2 euros a month.</p>
        </details>
        <details name="faq">
          <summary>Does it work without the internet?</summary>
          <p>Reminders do. Finding a plant from a photo needs a connection.</p>
        </details>
        <details name="faq">
          <summary>Can I delete my data?</summary>
          <p>Yes, at any time, in the settings of the app.</p>
        </details>
      </section>

      <section class="container section" id="sign-up">
        <h2>Start today</h2>
        <form class="sign-up" action="/sign-up" method="post">
          <label for="email">Your email</label>
          <div class="sign-up-row">
            <input id="email" name="email" type="email" autocomplete="email" aria-describedby="email-hint" required />
            <button class="button" type="submit">Create account</button>
          </div>
          <p class="hint" id="email-hint">For example, name@example.com. We never send advertising.</p>
        </form>
      </section>
    </main>

    <footer class="site-footer">
      <div class="container site-footer-row">
        <p>© 2026 Leafy</p>
        <nav aria-label="Footer">
          <a href="/privacy">Privacy</a>
          <a href="/contact">Contact</a>
        </nav>
      </div>
    </footer>
  </body>
</html>
```

`styles.css`:

```css
@layer reset, base, layout, components;

/* ---------- Settings ---------- */

:root {
  color-scheme: light dark;

  --page: light-dark(#ffffff, #101613);
  --surface: light-dark(#f1f6f3, #1b2520);
  --text: light-dark(#1b2a22, #e4ece7);
  --text-soft: light-dark(#4a5b52, #a9b8b0);
  --line: light-dark(#cddad2, #34433b);
  --main: light-dark(#14693f, #6ee7a8);
  --main-strong: light-dark(#0e4d2e, #a7f3d0);
  --on-main: light-dark(#ffffff, #0b2a1a);
  --error: light-dark(#b42318, #ff9d94);

  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 1.5rem;
  --space-4: 3rem;
  --space-5: 5rem;
  --radius: 0.75rem;
}

/* ---------- Reset ---------- */

@layer reset {
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body,
  h1,
  h2,
  h3,
  p,
  figure,
  blockquote {
    margin: 0;
  }

  ul {
    margin: 0;
    padding: 0;
  }

  input,
  button {
    font: inherit;
  }
}

/* ---------- Base ---------- */

@layer base {
  html {
    scroll-padding-top: var(--space-2);
  }

  body {
    font-family: system-ui, sans-serif;
    line-height: 1.6;
    color: var(--text);
    background: var(--page);
  }

  h1,
  h2,
  h3 {
    line-height: 1.2;
    text-wrap: balance;
  }

  h1 {
    font-size: clamp(2.25rem, 1.5rem + 3.5vw, 4rem);
  }

  h2 {
    font-size: clamp(1.5rem, 1.25rem + 1.25vw, 2.25rem);
  }

  a {
    color: var(--main);
  }

  a:hover {
    color: var(--main-strong);
  }

  :focus-visible {
    outline: 3px solid var(--main);
    outline-offset: 3px;
  }
}

/* ---------- Layout ---------- */

@layer layout {
  .container {
    width: min(100% - 2rem, 65rem);
    margin-inline: auto;
  }

  .section {
    padding-block: var(--space-4);
  }

  .section > h2 {
    margin-bottom: var(--space-3);
  }

  .site-header,
  .site-footer-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-1) var(--space-3);
    padding-block: var(--space-2);
  }

  .hero {
    display: grid;
    gap: var(--space-4);
    align-items: center;
    padding-block: var(--space-4);
  }

  .features {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: var(--space-3);
    list-style: none;
  }

  .site-footer {
    border-top: 1px solid var(--line);
  }

  @media (min-width: 48rem) {
    .hero {
      grid-template-columns: 3fr 2fr;
      padding-block: var(--space-5);
    }
  }
}

/* ---------- Components ---------- */

@layer components {
  .skip-link {
    position: absolute;
    top: var(--space-1);
    left: var(--space-1);
    padding: var(--space-1) var(--space-2);
    background: var(--page);
    transform: translateY(-200%);
  }

  .skip-link:focus {
    transform: translateY(0);
  }

  .logo {
    font-size: 1.5rem;
    font-weight: 800;
    text-decoration: none;
  }

  .site-nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
  }

  .site-nav a,
  .site-footer a {
    display: inline-block;
    padding-block: 0.25rem;
  }

  .site-footer a + a {
    margin-inline-start: var(--space-2);
  }

  .lead {
    max-width: 40ch;
    margin-block: var(--space-2) var(--space-3);
    font-size: 1.25rem;
    color: var(--text-soft);
  }

  .hero-picture {
    display: block;
    width: min(100%, 18rem);
    margin-inline: auto;
  }

  .leaf {
    fill: var(--main);
  }

  .pot {
    fill: light-dark(#c2703d, #d98a57);
  }

  .button {
    display: inline-block;
    padding: 0.75rem 1.5rem;
    font-weight: 700;
    text-decoration: none;
    color: var(--on-main);
    background: var(--main);
    border: none;
    border-radius: var(--radius);
    transition: background-color 0.2s ease;
  }

  .button:hover {
    color: var(--on-main);
    background: var(--main-strong);
  }

  .card {
    padding: var(--space-3);
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }

  .card h3 {
    margin-bottom: var(--space-1);
  }

  .quote-band {
    background: var(--surface);
  }

  .quote {
    text-align: center;
  }

  .quote blockquote {
    font-size: 1.5rem;
    text-wrap: balance;
  }

  .quote figcaption {
    margin-top: var(--space-1);
    color: var(--text-soft);
  }

  details {
    border-bottom: 1px solid var(--line);
  }

  summary {
    padding-block: var(--space-2);
    font-weight: 700;
    cursor: pointer;
  }

  details p {
    padding-bottom: var(--space-2);
  }

  .sign-up {
    max-width: 32rem;
  }

  .sign-up label {
    font-weight: 700;
  }

  .sign-up-row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin-block: var(--space-1);
  }

  .sign-up input {
    flex: 1 1 14rem;
    min-width: 0;
    padding: 0.75rem;
    color: inherit;
    background: var(--page);
    border: 2px solid var(--text-soft);
    border-radius: var(--radius);
  }

  .sign-up input:user-invalid {
    border-color: var(--error);
  }

  .hint {
    color: var(--text-soft);
  }

  .sign-up:has(input:user-invalid) .hint {
    font-weight: 700;
    color: var(--error);
  }

  @media (prefers-reduced-motion: no-preference) {
    .leaf {
      transform-origin: 50% 65%;
      animation: sway 4s ease-in-out infinite alternate;
    }
  }
}

@keyframes sway {
  from { transform: rotate(-2deg); }
  to   { transform: rotate(2deg); }
}
```

## Look at it again

- **Dark mode needs no second style sheet.** Every colour is written once with `light-dark()`, and `color-scheme` tells the browser that both are supported. Even the form field and the scroll bars follow.
- **The components know only roles,** such as `--surface` and `--text-soft`. They never name a real colour.
- **`--on-main`** is the colour for text **on top of** the main colour. In dark mode the button is light green, so its text must be dark.
- **Motion is added, not removed.** The leaves move only inside `prefers-reduced-motion: no-preference`. If the setting is missing or says "reduce", the plant simply stands still.
- **An error is more than a colour.** The hint also becomes bold, and the browser shows its own message.

## Check it

- [ ] Look at the page at 320px, 768px and 1400px. Is there no sideways scrolling?
- [ ] Is everything easy to read in light **and** in dark mode?
- [ ] Can you use the whole page with the keyboard, and always see where you are?
- [ ] Type `abc` in the email field and leave it. Does the hint turn red? Was it calm before you typed?
- [ ] Zoom to 200%. Is all the content still there?
- [ ] Turn on "reduced motion" in your system. Do the leaves stop?
- [ ] Run Lighthouse, and read each remark until you understand it.
- [ ] Does the W3C validator find no errors in your HTML?

## Make it better

1. **A theme button.** Let the visitor choose light or dark. With this design it is enough to set `color-scheme` on `<html>`. In JavaScript: `document.documentElement.style.colorScheme = "dark"`.
2. **Open the answers softly.** Look up `::details-content` and `interpolate-size` on MDN. They do not work in every browser yet, so the page must also be good without them.
3. **Put it online.** GitHub Pages, Netlify and Cloudflare Pages can publish a simple site for free. Then send the link to a friend and watch how they use it. You will learn more in five minutes than from any checklist.

You have now built a complete, modern page with nothing but HTML and CSS. The next step is JavaScript, which makes pages react in ways that CSS cannot.
