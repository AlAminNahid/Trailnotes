---
title: "Project: dashboard with dark mode"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The last project puts everything together. You will build a dashboard for the owner of the coffee shop: numbers of the day, a small chart and a table with orders. It has its own design with `@theme`, a switch for dark mode, and it works on a phone.

## What it does

| Part | On a phone | On a desktop |
| --- | --- | --- |
| Menu | A row at the top that you can move sideways | A sidebar on the left |
| Four numbers | Two in a row | Four in a row |
| Chart and best sellers | Below each other | Side by side |
| Orders | The table moves sideways in its own box | The full table |

## What you practise

`@theme` with `light-dark()`, `@custom-variant`, grid, sticky, states, tables, and class names that are written in full.

## Plan first

1. **The theme comes first.** Which colours do you need? Page, card, text, quiet text, line and brand.
2. **Then the big parts:** a sidebar and a main part. That is a grid with two columns.
3. **Then the small parts,** one after another.

If the theme is good, you do not need one single `dark:` for your colours.

## Build it step by step

1. Write the theme in `style.css`.
2. Make the skeleton: sidebar, main part and header.
3. Add the four numbers.
4. Add the chart. Each bar is only a box with a height in percent.
5. Add the table.
6. Add the switch for dark mode.
7. Look at everything on a small screen.

## Hints

- For the skeleton: `lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]`.
- The height of a bar comes from data, so `style="height: 60%"` is right here.
- `tabular-nums` makes all digits equally wide, so numbers in a table line up.
- The status needs a **word** and not only a colour. Not everybody can see the difference between red and green.

## One solution

`src/style.css`:

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-page: light-dark(#f5f5f4, #0c0a09);
  --color-card: light-dark(#ffffff, #1c1917);
  --color-ink: light-dark(#1c1917, #f5f5f4);
  --color-ink-soft: light-dark(#57534e, #a8a29e);
  --color-line: light-dark(#d6d3d1, #44403c);
  --color-brand: light-dark(#92400e, #fbbf24);
  --color-brand-soft: light-dark(#fef3c7, #422006);
  --radius-card: 1rem;
}

@layer components {
  .card {
    @apply rounded-card border border-line bg-card p-5;
  }
}
```

`index.html`:

```html
<!doctype html>
<html lang="en" class="scheme-light dark:scheme-dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dashboard | Bean &amp; Cup</title>
    <link rel="stylesheet" href="/src/style.css" />
    <script>
      const saved = localStorage.getItem("theme");
      const deviceIsDark = matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", saved ? saved === "dark" : deviceIsDark);
    </script>
  </head>
  <body class="min-h-dvh bg-page text-ink lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
    <aside class="border-b border-line bg-card lg:border-r lg:border-b-0">
      <div class="p-4 lg:sticky lg:top-0">
        <p class="px-3 text-lg font-bold text-brand">Bean &amp; Cup</p>
        <nav class="mt-2 flex gap-1 overflow-x-auto p-1 lg:mt-6 lg:flex-col" aria-label="Main">
          <a
            class="rounded-lg px-3 py-2 font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand"
            href="#"
            aria-current="page"
            >Today</a
          >
          <a
            class="rounded-lg px-3 py-2 font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            href="#orders"
            >Orders</a
          >
          <a
            class="rounded-lg px-3 py-2 font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
            href="#sellers"
            >Products</a
          >
        </nav>
      </div>
    </aside>

    <main class="mx-auto w-full max-w-6xl p-4 lg:p-8">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold tracking-tight">Good morning, Mina</h1>
          <p class="text-ink-soft">This is your Friday so far.</p>
        </div>
        <button
          class="cursor-pointer rounded-lg border border-line bg-card px-4 py-2 font-medium hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          id="theme"
          type="button"
        >
          Change light or dark
        </button>
      </header>

      <dl class="mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div class="card">
          <dt class="text-sm text-ink-soft">Cups sold</dt>
          <dd class="mt-1 text-3xl font-bold tabular-nums">184</dd>
        </div>
        <div class="card">
          <dt class="text-sm text-ink-soft">Money taken</dt>
          <dd class="mt-1 text-3xl font-bold tabular-nums">€612</dd>
        </div>
        <div class="card">
          <dt class="text-sm text-ink-soft">New guests</dt>
          <dd class="mt-1 text-3xl font-bold tabular-nums">23</dd>
        </div>
        <div class="card">
          <dt class="text-sm text-ink-soft">Waiting time</dt>
          <dd class="mt-1 text-3xl font-bold tabular-nums">4 min</dd>
        </div>
      </dl>

      <div class="mt-4 grid gap-4 lg:grid-cols-3">
        <section class="card lg:col-span-2">
          <h2 class="font-semibold">Cups per day</h2>
          <ol class="mt-6 flex h-48 gap-2 sm:gap-4">
            <li class="flex flex-1 flex-col items-center justify-end gap-1 text-sm">
              <span class="tabular-nums">150</span>
              <div class="w-full rounded-t-md bg-brand" style="height: 56%"></div>
              <span class="text-ink-soft">Mon</span>
            </li>
            <li class="flex flex-1 flex-col items-center justify-end gap-1 text-sm">
              <span class="tabular-nums">170</span>
              <div class="w-full rounded-t-md bg-brand" style="height: 63%"></div>
              <span class="text-ink-soft">Tue</span>
            </li>
            <li class="flex flex-1 flex-col items-center justify-end gap-1 text-sm">
              <span class="tabular-nums">120</span>
              <div class="w-full rounded-t-md bg-brand" style="height: 45%"></div>
              <span class="text-ink-soft">Wed</span>
            </li>
            <li class="flex flex-1 flex-col items-center justify-end gap-1 text-sm">
              <span class="tabular-nums">200</span>
              <div class="w-full rounded-t-md bg-brand" style="height: 75%"></div>
              <span class="text-ink-soft">Thu</span>
            </li>
            <li class="flex flex-1 flex-col items-center justify-end gap-1 text-sm">
              <span class="tabular-nums">184</span>
              <div class="w-full rounded-t-md bg-brand" style="height: 69%"></div>
              <span class="text-ink-soft">Fri</span>
            </li>
          </ol>
        </section>

        <section class="card scroll-mt-4" id="sellers">
          <h2 class="font-semibold">Best sellers</h2>
          <ol class="mt-4 divide-y divide-line">
            <li class="flex justify-between gap-4 py-3"><span>Latte</span><span class="tabular-nums">72</span></li>
            <li class="flex justify-between gap-4 py-3"><span>Espresso</span><span class="tabular-nums">51</span></li>
            <li class="flex justify-between gap-4 py-3"><span>Cold brew</span><span class="tabular-nums">34</span></li>
          </ol>
        </section>
      </div>

      <section class="card mt-4 scroll-mt-4" id="orders">
        <h2 class="font-semibold" id="orders-title">Last orders</h2>
        <div
          class="mt-4 overflow-x-auto focus-visible:outline-2 focus-visible:outline-brand"
          role="region"
          aria-labelledby="orders-title"
          tabindex="0"
        >
          <table class="w-full min-w-lg text-left">
            <thead class="border-b border-line text-sm text-ink-soft">
              <tr>
                <th class="py-2 pr-4 font-medium" scope="col">Number</th>
                <th class="py-2 pr-4 font-medium" scope="col">Drink</th>
                <th class="py-2 pr-4 font-medium" scope="col">Status</th>
                <th class="py-2 text-right font-medium" scope="col">Price</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-line">
              <tr>
                <td class="py-3 pr-4 tabular-nums">1042</td>
                <td class="py-3 pr-4">Latte with oat milk</td>
                <td class="py-3 pr-4">
                  <span class="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-900">Ready</span>
                </td>
                <td class="py-3 text-right tabular-nums">€3.90</td>
              </tr>
              <tr>
                <td class="py-3 pr-4 tabular-nums">1041</td>
                <td class="py-3 pr-4">2 × Espresso</td>
                <td class="py-3 pr-4">
                  <span class="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">Making</span>
                </td>
                <td class="py-3 text-right tabular-nums">€4.00</td>
              </tr>
              <tr>
                <td class="py-3 pr-4 tabular-nums">1040</td>
                <td class="py-3 pr-4">Cold brew</td>
                <td class="py-3 pr-4">
                  <span class="rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-900">Cancelled</span>
                </td>
                <td class="py-3 text-right tabular-nums">€4.00</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>

    <script>
      document.querySelector("#theme").addEventListener("click", () => {
        const isDark = document.documentElement.classList.toggle("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
      });
    </script>
  </body>
</html>
```

## Look at it again

- **Only one `dark:` in the whole page,** on the `<html>` element. It tells the browser "dark now", and `light-dark()` in the theme does the rest.
- **`.card` is made with `@apply`,** because we have no components here and the box comes back seven times. In React, it would be a `<Card>` component.
- **`aria-[current=page]:`** colours the active link. The attribute is there for screen readers anyway, so you need no extra class such as `active`.
- **The numbers are also written above the bars.** Nobody has to guess the height.
- **The status colours stay the same in dark mode.** Light labels with dark text are readable on both backgrounds.

## Check it

- [ ] Click the switch, and reload the page. Is your choice still there?
- [ ] Delete the saved choice in the Console with `localStorage.removeItem("theme")`. Does the page follow your device again after a reload?
- [ ] At 320 pixels: does only the **table** move sideways, and not the whole page?
- [ ] Can you reach the menu, the button and the table with Tab?
- [ ] Change `--color-brand` in the theme. Does the whole page follow?

## Make it better

1. Write the orders as a list in JavaScript and create the rows with a loop, as in *Keeping Tailwind code clean*. Write the status classes **in full**.
2. Add a field above the table that filters the orders by the name of the drink.
3. Show grey boxes with `animate-pulse` for one second before the numbers appear.
4. Later, build the same page with React components. You will see how much shorter it becomes.

You can now read and write Tailwind. When you meet an unknown class, you know what to do: read the name, guess, and look it up in the docs.
