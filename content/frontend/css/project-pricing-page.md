---
title: "Project: pricing page with Grid"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A pricing page is a classic Grid exercise. Three plans stand next to each other, and everything has to line up: names, prices, features and buttons. On a phone they are stacked.

## What it does

- It shows three plans: Free, Pro and Team.
- The Pro plan stands out as the recommended one.
- All the parts line up across the plans, even if the texts have different lengths.
- The number of columns changes by itself, **without a media query**.
- A table below compares the details. On a phone, the table scrolls sideways inside its own box.

## What you practise

`auto-fit` and `minmax()`, `subgrid`, modifiers with variables, tables on small screens and layout debugging.

## Plan first

1. Look at one plan. It has four parts from top to bottom: name, price, features and button.
2. Three cards with four parts each make a grid of **three columns and four rows**.
3. Each card covers one column and all four rows. It has to share its rows with the other cards. That is exactly what `subgrid` is for.

## Build it step by step

1. Write the HTML. The plans are a list, and each plan has a heading.
2. Make the grid of cards with `auto-fit`. Resize the window and watch the columns change.
3. Give one plan a much longer text. Notice that the buttons no longer line up.
4. Add `grid-row: span 4` and `subgrid`. Now they do.
5. Make the Pro plan stand out.
6. Add the table in a box with `overflow-x: auto`.

## Hints

- With `subgrid`, the card takes over the `gap` of its parent. You can set another `row-gap` for the card.
- Click the `grid` badge in DevTools to see the rows.
- Do not mark the best plan with colour only. Add the words "Most popular".

## One solution

`index.html`:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Prices | Notely</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="page">
      <h1>Simple prices</h1>
      <p class="intro">Start for free. Change or cancel at any time.</p>

      <ul class="plans">
        <li class="plan">
          <h2 class="plan-name">Free</h2>
          <p class="plan-price"><strong>€0</strong> per month</p>
          <ul class="plan-features">
            <li>50 notes</li>
            <li>One device</li>
          </ul>
          <a class="plan-button" href="/start?plan=free">Start with Free</a>
        </li>

        <li class="plan plan-popular">
          <h2 class="plan-name">Pro <span class="tag">Most popular</span></h2>
          <p class="plan-price"><strong>€6</strong> per month</p>
          <ul class="plan-features">
            <li>Unlimited notes</li>
            <li>All your devices, even without an internet connection</li>
            <li>Search in photos and documents</li>
          </ul>
          <a class="plan-button" href="/start?plan=pro">Start with Pro</a>
        </li>

        <li class="plan">
          <h2 class="plan-name">Team</h2>
          <p class="plan-price"><strong>€12</strong> per person and month</p>
          <ul class="plan-features">
            <li>Everything in Pro</li>
            <li>Shared folders</li>
          </ul>
          <a class="plan-button" href="/start?plan=team">Start with Team</a>
        </li>
      </ul>

      <h2 id="compare">Compare the plans</h2>
      <div class="table-box" role="region" aria-labelledby="compare" tabindex="0">
        <table>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">Free</th>
              <th scope="col">Pro</th>
              <th scope="col">Team</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Notes</th>
              <td>50</td>
              <td>Unlimited</td>
              <td>Unlimited</td>
            </tr>
            <tr>
              <th scope="row">Storage</th>
              <td>100 MB</td>
              <td>10 GB</td>
              <td>50 GB per person</td>
            </tr>
            <tr>
              <th scope="row">Support</th>
              <td>Help pages</td>
              <td>Email</td>
              <td>Email and phone</td>
            </tr>
          </tbody>
        </table>
      </div>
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
  --text: #1f2937;
  --text-soft: #4b5563;
  --line: #d1d5db;
  --main: #6d28d9;
  --main-dark: #4c1d95;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color: var(--text);
  background: #f9fafb;
}

:focus-visible {
  outline: 3px solid var(--main);
  outline-offset: 3px;
}

.page {
  width: min(100% - 2rem, 70rem);
  margin-inline: auto;
  padding-block: 3rem;
}

h1 {
  margin: 0;
  font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
  text-align: center;
}

.intro {
  margin: 0.5rem 0 3rem;
  text-align: center;
  color: var(--text-soft);
}

/* The plans */

.plans {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 1.5rem;
  margin: 0 0 4rem;
  padding: 0;
  list-style: none;
}

.plan {
  --plan-line: var(--line);
  --button-bg: white;
  --button-text: var(--main);

  display: grid;
  grid-row: span 4;
  grid-template-rows: subgrid;
  row-gap: 1rem;
  padding: 1.5rem;
  background: white;
  border: 2px solid var(--plan-line);
  border-radius: 1rem;
}

.plan-popular {
  --plan-line: var(--main);
  --button-bg: var(--main);
  --button-text: white;
}

.plan-name {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 1.25rem;
}

.tag {
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  color: white;
  background: var(--main);
  border-radius: 999px;
}

.plan-price {
  margin: 0;
  color: var(--text-soft);
}

.plan-price strong {
  font-size: 2.5rem;
  line-height: 1;
  color: var(--text);
}

.plan-features {
  margin: 0;
  padding-left: 1.25rem;
}

.plan-features li + li {
  margin-top: 0.5rem;
}

.plan-button {
  padding: 0.75rem 1rem;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
  color: var(--button-text);
  background: var(--button-bg);
  border: 2px solid var(--main);
  border-radius: 0.5rem;
}

.plan-button:hover {
  color: white;
  background: var(--main-dark);
  border-color: var(--main-dark);
}

/* The table */

.table-box {
  overflow-x: auto;
  background: white;
  border: 1px solid var(--line);
  border-radius: 1rem;
}

table {
  width: 100%;
  min-width: 36rem;
  border-collapse: collapse;
}

th,
td {
  padding: 0.75rem 1rem;
  text-align: left;
}

tbody tr {
  border-top: 1px solid var(--line);
}
```

## Look at it again

- **`subgrid` makes the rows common.** The feature list of Pro is the longest, so it decides the height of that row in every card. All the buttons then sit on the same line.
- **The Pro plan changes only three variables.** The layout is not repeated.
- **`role="region"`, a name and `tabindex="0"`** on the table box let keyboard users scroll it with the arrow keys. This is one of the few good uses of `tabindex`.
- **Each link has its own text.** "Start with Pro" is clear in a list of links. Three times "Start" is not.

## Check it

- [ ] Drag the window from wide to narrow. Do you see three columns, then two, then one?
- [ ] Add five more features to Free. Do the buttons still line up?
- [ ] At 320px, does only the **table** scroll sideways, and not the page?
- [ ] Can you reach the table with Tab and scroll it with the arrow keys?

With two columns, the third plan sits alone in the second row. That is normal for `auto-fit`. If you do not like it, use one column up to 900px and three from there, with a media query.

## Make it better

1. Add a fourth plan. What happens to the columns?
2. Keep the first column of the table visible while the rest scrolls: `position: sticky; left: 0` and a background on `tbody th`.
3. Add two radio buttons, "Monthly" and "Yearly", and show the matching prices with `:has()` (see *Modern CSS*). No JavaScript is needed.
