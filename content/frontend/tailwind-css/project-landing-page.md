---
title: "Project: responsive landing page"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You will build the start page of the coffee shop **Bean & Cup**. It has a header with a menu, a big welcome area, three cards, a part with a picture, and a footer. It must look good on a phone and on a desktop.

## What it does

| Part | On a phone | On a desktop |
| --- | --- | --- |
| Header | Logo and a "Menu" button | Logo and all the links in a row |
| Welcome area | Text above, picture below | Side by side |
| Coffee cards | One column | Three columns |
| Opening hours | One column | Side by side |

## What you practise

Flex, grid, `sticky`, all the responsive prefixes, `popover` for the phone menu, and good spacing.

## Plan first

Draw two small sketches on paper, one for the phone and one for the desktop. Write next to each part: flex or grid? Then start with the **phone**.

## Build it step by step

1. Write the HTML for all parts, without classes.
2. Set a maximum width for the content: `mx-auto max-w-6xl px-4`. You will use it in every part.
3. Style the page from top to bottom for the phone. Do not write a prefix yet.
4. Make the window wider and add `md:` where it is needed.
5. Build the menu last.

## Hints

- **The menu needs no JavaScript.** A button with `popovertarget="menu"` opens an element with `id="menu"` and `popover`. The browser also closes it with Esc or a click outside.
- The browser hides a closed popover. With `md:flex` you show it on bigger screens all the time.
- The browser puts an open popover in the middle of the screen. `inset-x-0 top-16` and `w-full` move it below the header.
- `scroll-mt-20` on a part leaves room for the sticky header when somebody jumps to it.

## One solution

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bean &amp; Cup | Fresh coffee every morning</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body class="bg-white text-gray-900">
    <a
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      href="#main"
    >
      Skip to main content
    </a>

    <header class="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <a class="text-xl font-bold text-amber-900" href="/">Bean &amp; Cup</a>
        <button
          class="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 font-medium md:hidden"
          type="button"
          popovertarget="menu"
        >
          Menu
        </button>
        <nav
          class="inset-x-0 top-16 w-full border-b border-gray-200 bg-white p-4 md:static md:flex md:w-auto md:gap-6 md:border-0 md:p-0"
          id="menu"
          aria-label="Main"
          popover
        >
          <a class="block rounded-lg py-3 font-medium hover:text-amber-800 md:py-0" href="#coffee">Our coffee</a>
          <a class="block rounded-lg py-3 font-medium hover:text-amber-800 md:py-0" href="#visit">Visit us</a>
          <a class="block rounded-lg py-3 font-medium hover:text-amber-800 md:py-0" href="#contact">Contact</a>
        </nav>
      </div>
    </header>

    <main id="main">
      <section class="bg-amber-50">
        <div class="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 class="text-4xl font-bold tracking-tight text-balance md:text-5xl">
              Your morning starts with a good cup
            </h1>
            <p class="mt-4 max-w-prose text-lg text-gray-700">
              We roast our beans every day at five. At seven, the door is open and the milk is warm.
            </p>
            <div class="mt-8 flex flex-wrap gap-4">
              <a
                class="rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
                href="#visit"
              >
                Find us
              </a>
              <a
                class="rounded-lg border border-amber-800 px-6 py-3 font-semibold text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
                href="#coffee"
              >
                See the menu
              </a>
            </div>
          </div>
          <img
            class="aspect-4/3 w-full rounded-2xl bg-amber-200 object-cover"
            src="/shop.jpg"
            alt="Two people drinking coffee at the window of our shop"
            width="800"
            height="600"
          />
        </div>
      </section>

      <section class="mx-auto max-w-6xl scroll-mt-20 px-4 py-16" id="coffee">
        <h2 class="text-3xl font-bold tracking-tight">Our coffee</h2>
        <ul class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <li class="flex flex-col rounded-2xl border border-gray-200 p-6">
            <h3 class="text-lg font-semibold">Espresso</h3>
            <p class="mt-2 text-gray-600">Small, strong and ready in a minute.</p>
            <p class="mt-auto pt-4 font-semibold text-amber-900">€2.00</p>
          </li>
          <li class="flex flex-col rounded-2xl border border-gray-200 p-6">
            <h3 class="text-lg font-semibold">Latte</h3>
            <p class="mt-2 text-gray-600">A lot of warm milk with one or two shots of espresso. Also with oat milk.</p>
            <p class="mt-auto pt-4 font-semibold text-amber-900">€3.50</p>
          </li>
          <li class="flex flex-col rounded-2xl border border-gray-200 p-6">
            <h3 class="text-lg font-semibold">Cold brew</h3>
            <p class="mt-2 text-gray-600">Twelve hours in cold water. Soft and fresh.</p>
            <p class="mt-auto pt-4 font-semibold text-amber-900">€4.00</p>
          </li>
        </ul>
      </section>

      <section class="scroll-mt-20 bg-gray-100" id="visit">
        <div class="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <h2 class="text-3xl font-bold tracking-tight">Visit us</h2>
            <p class="mt-4 max-w-prose text-gray-700">
              You find us next to the old station. There are twenty seats inside and ten in the sun.
            </p>
          </div>
          <dl class="divide-y divide-gray-300">
            <div class="flex justify-between gap-4 py-3">
              <dt class="font-medium">Monday to Friday</dt>
              <dd>7:00 to 18:00</dd>
            </div>
            <div class="flex justify-between gap-4 py-3">
              <dt class="font-medium">Saturday</dt>
              <dd>8:00 to 18:00</dd>
            </div>
            <div class="flex justify-between gap-4 py-3">
              <dt class="font-medium">Sunday</dt>
              <dd>9:00 to 14:00</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>

    <footer class="scroll-mt-20 bg-gray-900 text-gray-300" id="contact">
      <div class="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 md:flex-row md:justify-between">
        <p>© 2026 Bean &amp; Cup</p>
        <a class="underline hover:text-white" href="mailto:hello@example.com">hello@example.com</a>
      </div>
    </footer>
  </body>
</html>
```

Put a photo with the name `shop.jpg` into the folder `public`. Without it, you see a light yellow box.

## Look at it again

- **The same three classes** in every part: `mx-auto max-w-6xl px-4`. So all the left edges are on one line. This makes a page look calm.
- **There are few prefixes.** Most classes are the same on all screens.
- **`mt-auto` on the price** pushes it to the bottom of the card. The prices stay on one line, even if one text is longer.
- **Colours over the full width:** the outer `<section>` has the background, and the inner `<div>` limits the width.
- **`sr-only focus:not-sr-only`** hides the skip link until somebody presses Tab.

## Check it

- [ ] Look at the page at 320, 768 and 1280 pixels. Does anything stick out?
- [ ] On a narrow screen, open the menu. Does Esc close it?
- [ ] Press Tab right after loading. Do you see the skip link?
- [ ] Click "Visit us". Can you read the title below the header?
- [ ] Zoom to 200%. Is everything still there?

If you tap a link in the phone menu, the menu stays open until you tap outside it. When you know JavaScript, you can close it with `hidePopover()`.

## Make it better

1. Add a fourth coffee. How does the grid look between 640 and 1024 pixels?
2. Add a part "What our guests say" with two quotes.
3. Put the label "New" on the corner of the cold brew card.
