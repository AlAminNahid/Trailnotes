---
title: Testing components
reviewed: 2026-12-30
reviewEveryMonths: 6
---

You change something in the cart, and suddenly ordering no longer works. You notice it only when a guest complains. **Tests** are small programs that click through your app and tell you at once.

## Think of a test driver

Before a car is sold, somebody drives it: does it brake, do the lights work? The test driver does not open the engine. They use the car **like a customer**. Good tests do the same: they click, type and look at what is on the page.

## Setting it up

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

- **Vitest** runs the tests. It fits together with Vite.
- **jsdom** plays a browser, without a window.
- **Testing Library** helps you to find and click things.

In `vite.config.ts`, you say how to test:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setup-tests.ts",
  },
});
```

If you use Tailwind, keep `tailwindcss()` in the list of plugins. And create `src/setup-tests.ts` with one line:

```ts
import "@testing-library/jest-dom/vitest";
```

## The first test

We have this counter:

```tsx
// src/Counter.tsx
import { useState } from "react";

export default function Counter({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  return (
    <section>
      <h2>{name}</h2>
      <p>In the cart: {count}</p>
      <button onClick={() => setCount(count + 1)}>Add</button>
    </section>
  );
}
```

And this is its test, in the file `src/Counter.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import Counter from "./Counter.tsx";

test("adds one cup with every click", async () => {
  const user = userEvent.setup();
  render(<Counter name="Latte" />);

  expect(screen.getByText("In the cart: 0")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Add" }));

  expect(screen.getByText("In the cart: 1")).toBeInTheDocument();
});
```

Run it with `npx vitest`. It keeps running and repeats the tests as soon as you save.

Every test has three parts:

1. **Prepare:** `render(...)` shows the component.
2. **Act:** `user.click(...)` does what a person would do.
3. **Check:** `expect(...)` compares the result.

## How do I find something?

Look for it in the way in which **people** find it, in this order:

| Find with | For |
| --- | --- |
| `getByRole("button", { name: "Add" })` | Buttons, links, headings |
| `getByLabelText("Your name")` | Form fields |
| `getByText("Thank you")` | Normal text |
| `getByTestId("...")` | Only if nothing else works |

A nice side effect: if you cannot find a button by its name, then a screen reader cannot find it either. The test has shown you a real problem.

**`getBy`, `queryBy` or `findBy`?**

- **`getBy`**: it must be there now. Otherwise there is an error.
- **`queryBy`**: perhaps it is there. Good for checking that something is **not** there.
- **`findBy`**: it will come soon. It waits a moment. Good for loaded data.

## Typing and sending

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import OrderForm from "./OrderForm.tsx";

test("sends the name", async () => {
  const user = userEvent.setup();
  const onOrder = vi.fn();
  render(<OrderForm onOrder={onOrder} />);

  await user.type(screen.getByLabelText("Your name"), "Mina");
  await user.click(screen.getByRole("button", { name: "Order now" }));

  expect(onOrder).toHaveBeenCalledWith("Mina");
});
```

`vi.fn()` is a **fake function** that remembers how it was called. So we can check whether the form reports the right thing, without really ordering anything.

## What should I test?

**Good to test:**

- what the visitor can do: add, order, search,
- difficult rules, such as discounts. Put them into normal functions and test those directly. It is quicker,
- mistakes that have already happened once. First write a test that shows the mistake, and then repair it.

**Not worth it:**

- whether a class name is right,
- how the state inside is called. If you rewrite the component and it does the same, the test should still pass,
- things that belong to React or to a library.

You do not need 100%. A few tests for the most important ways through your app are worth more than a hundred tests for small things.

## The whole app in a real browser

For the most important way, for example "choose a drink, order, see the thank-you", there are **end-to-end tests**. They control a real browser. The best-known tool is **Playwright**. They are slower, so you write only a few.

## Common mistakes

- **Forgetting `await`** in front of `user.click`. The test checks too early.
- **Testing the inside** and not what people see.
- **Tests that depend on each other.** Each one must work alone.
- **Testing nothing, because "everything" is too much.** Start with one test.

## Check yourself

1. What are the three parts of a test?
2. How do you find a button in the best way?
3. You want to check that no error message is visible. `getBy` or `queryBy`?
4. Why should a test not look at the state inside?

## Answers

1. Prepare, act and check.
2. By its role and its name: `getByRole("button", { name: "..." })`.
3. `queryBy`, because `getBy` gives an error if nothing is there.
4. People only see the page. If you rebuild the inside and everything still works, the test should pass.
