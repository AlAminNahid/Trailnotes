---
title: Testing a Next.js app
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You know tests from the React notes. In Next.js, one thing is different: a large part of your app runs on the server. So it is worth thinking about **what** you test **how**.

## Think of checking a new kitchen

You test every device on its own: is the oven getting hot? That is quick. And then you cook **one complete meal**, from shopping to washing up. This takes longer, but only then do you know that everything works together. You need both.

## Three kinds of tests

| Kind | What? | How quick? | How many? |
| --- | --- | --- | --- |
| **Unit test** | A function, such as "calculate the price" | Very quick | Many |
| **Component test** | A form or a button | Quick | Some |
| **End-to-end test** | The whole app in a real browser | Slow | A few, for the most important ways |

In Next.js, the third kind is especially important, because server and browser work together there. A component test cannot check an `async` Server Component at the moment.

## Unit tests: the rules

Put difficult rules into normal functions, **without** React and without a database:

```ts
// lib/opening.ts
export function isOpen(day: number, hour: number): boolean {
  const opensAt = day === 0 || day === 6 ? 9 : 8; // later at the weekend
  return hour >= opensAt && hour < 18;
}
```

Such a function can be tested without any extra tool. Node.js brings everything with it:

```ts
// lib/opening.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { isOpen } from "./opening.ts";

test("opens later at the weekend", () => {
  assert.equal(isOpen(1, 8), true); // Monday
  assert.equal(isOpen(6, 8), false); // Saturday
});

test("closes at 18", () => {
  assert.equal(isOpen(1, 17), true);
  assert.equal(isOpen(1, 18), false);
});
```

Run it with `node --test lib/*.test.ts`. (For the ending `.ts` in the import, `"allowImportingTsExtensions": true` must be in your `tsconfig.json`.)

In bigger projects, people use **Vitest** for this, as in the React notes. The [Next.js guide](https://nextjs.org/docs/app/guides/testing/vitest) shows you the setup.

## End-to-end tests with Playwright

**Playwright** controls a real browser: it opens pages, clicks and types.

```bash
npm init playwright
```

It asks a few questions. Take the suggestions. Then tell it how to start your app:

```ts
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
  use: { baseURL: "http://localhost:3000" },
});
```

And here is a test for the guest book:

```ts
// tests/guest-book.spec.ts
import { expect, test } from "@playwright/test";

test("a guest can write an entry", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Name").fill("Mina");
  await page.getByLabel("Message").fill("The best latte in town");
  await page.getByRole("button", { name: "Write" }).click();

  await expect(page.getByText("The best latte in town")).toBeVisible();
});
```

Run it with `npx playwright test`. With `npx playwright test --ui`, you can watch it.

You find things as people do: by label, role and text. This is the same way of thinking as in Testing Library.

`toBeVisible()` waits a moment by itself. So you do not have to write "wait two seconds".

### One special thing in Next.js

After you go to another page, Next.js may keep the **old page hidden** in the background, so the way back is quick. Then a text could exist twice: once visible and once hidden. If Playwright complains about this, search only for what is visible: `page.getByText("...").filter({ visible: true })`.

## A database for tests

Never test with your real data! Take a second database that is empty at the start. With SQLite, this is simply another file. With PostgreSQL, you create a second database and set another `DATABASE_URL` for the tests.

## What should I test?

Begin with the question: **"What would be the worst thing if it broke?"** In a shop: ordering, paying, logging in. Write **one** end-to-end test for each of these.

Then test the difficult rules with unit tests: prices, discounts, opening hours.

Do **not** forget the forbidden ways:

- Can somebody without a login open `/staff`?
- What happens with an empty form, or with 5000 letters?

## Let a machine run them

It is of no use if you forget the tests. Services such as **GitHub Actions** run them with every change. If a test is red, the change is not published. Set this up as soon as other people work with you.

## Common mistakes

- **Only end-to-end tests.** They are slow, and it is hard to find the reason.
- **Tests that depend on each other.** Each one must work alone.
- **Testing against the real database.**
- **Testing with `npm run dev`.** Take the finished version. This is what your visitors get.

## Check yourself

1. Why are end-to-end tests especially important in Next.js?
2. Where do you put difficult rules so that they are easy to test?
3. What do you test first?
4. Why do you need a second database?

## Answers

1. Server and browser work together there, and only a complete test shows whether this works.
2. Into normal functions, without React and without a database.
3. The thing whose failure would be the worst, such as ordering or paying.
4. So that tests do not change or delete any real data.
