---
title: "Project: profile card"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Time to build something. You will make a profile card with everything from the last notes: spacing, colours, text, borders and shadows. Try it yourself first, and look at the solution only when you are finished or really stuck.

## What it does

A card in the middle of the page shows a round photo, a name, a job, a short text, three skills and a button.

```text
        +---------------------------+
        |          (photo)          |
        |        Mina Rahman        |
        |       Coffee roaster      |
        |                           |
        |  I roast our beans every  |
        |  morning at five o'clock. |
        |                           |
        |  Roasting  Latte  Beans   |
        |                           |
        |     [ Send a message ]    |
        +---------------------------+
```

## What you practise

`mx-auto`, `max-w-`, padding and margin, colours, text sizes, `rounded-full`, shadows and a clear focus line.

## Plan first

Look at the picture and answer three questions:

1. Which text is the most important? It gets the biggest size.
2. Which things belong together? They stand close to each other.
3. Which **one** strong colour do you want? Only the button gets it.

## Build it step by step

1. Write the HTML without any classes. Does it make sense?
2. Style the page: a light grey background.
3. Make the card: width, padding, white background, round corners.
4. Add the photo, then the texts.
5. Add the skills.
6. Style the button last, with hover and focus.

Save after every step and look at the page.

## Hints

- `text-center` on the card also centres the photo if the photo is `inline-block`.
- For the skills, `flex flex-wrap justify-center gap-2` puts them in a row in the middle. You will learn exactly how in the next note.
- Give the photo a background colour, so you see a circle before the photo has loaded.

## One solution

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mina Rahman | Coffee roaster</title>
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body class="bg-gray-100 p-4 text-gray-900">
    <main class="mx-auto mt-12 w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
      <img
        class="inline-block size-28 rounded-full bg-gray-200 object-cover"
        src="/mina.jpg"
        alt="Mina Rahman smiling"
        width="112"
        height="112"
      />
      <h1 class="mt-4 text-2xl font-bold tracking-tight">Mina Rahman</h1>
      <p class="text-gray-600">Coffee roaster</p>

      <p class="mt-4 leading-relaxed">I roast our beans every morning at five o'clock.</p>

      <ul class="mt-6 flex flex-wrap justify-center gap-2 text-sm font-medium text-amber-900">
        <li class="rounded-full bg-amber-100 px-3 py-1">Roasting</li>
        <li class="rounded-full bg-amber-100 px-3 py-1">Latte art</li>
        <li class="rounded-full bg-amber-100 px-3 py-1">Beans</li>
      </ul>

      <a
        class="mt-8 inline-block rounded-lg bg-amber-800 px-6 py-3 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
        href="mailto:mina@example.com"
      >
        Send a message
      </a>
    </main>
  </body>
</html>
```

Put your own photo into a folder with the name `public` and call it `mina.jpg`. Vite serves everything in `public` directly. If you use the quick one-line setup, replace the `<link>` with the `<script>` from *Setting up Tailwind*, and write `src="mina.jpg"`.

## Look at it again

- **Distance shows what belongs together.** The job has no margin at the top, so it stays with the name. The button has `mt-8`, because it is something new.
- **There is one strong colour.** Your eye goes to the button.
- **The text classes of the skills are on the `<ul>`.** Font size and colour are inherited, so you do not have to write them three times.
- **There is no CSS file to search through.** Everything about the card is in one place.

## Check it

- [ ] Make the window 320 pixels wide. Is everything inside the card?
- [ ] Press Tab. Is there a clear line around the button?
- [ ] Remove the photo. Do you still see a grey circle?
- [ ] Give Mina a very long name. Does it still look good?

## Make it better

1. Change the colour of the whole card from amber to teal. How many classes do you have to change? Remember this number for *Your own design with @theme*.
2. Add a line between the skills and the button with `border-t` and some space.
3. Make a second card and put both next to each other after the next note.
