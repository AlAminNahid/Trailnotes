---
title: 'Project: coffee order'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Now the menu comes alive. Guests put drinks into a cart, change the number and send the order. This is a complete small app with state in the right place.

## What it does

- A list of drinks, each with an "Add" button.
- A cart that shows the number, the price and the total.
- Plus and minus for each drink. At zero, it disappears from the cart.
- A search field that filters the drinks.
- A form with a name. After sending, there is a thank-you message, and the cart is empty.

## What you practise

State, lists in the state, lifting state up, controlled and uncontrolled fields, and values that are calculated.

## Plan first

**Which pieces are there?** `App`, `DrinkList`, `Cart` and `OrderForm`.

**Which state is really needed?** Write down everything that changes, and cross out what you can calculate:

| Information | State? |
| --- | --- |
| What is in the cart | **Yes** |
| The search word | **Yes** |
| The name of the guest after sending | **Yes** |
| The filtered drinks | No, from the search word |
| The total | No, from the cart |
| The number of things in the cart | No, from the cart |

**Where does it belong?** `DrinkList` and `Cart` both need the cart, so it belongs into `App`. Only `DrinkList` needs the search word, so it stays there.

## Build it step by step

1. Show the drinks from a list.
2. Add the cart as state in `App`. At first, only show its content as text.
3. Write `changeCount(id, change)`. It can do everything: add, more and less.
4. Build `Cart` with the total.
5. Add the search.
6. Add the form.

## Hints

- The cart is an object: from the id of the drink to the number, for example `{ latte: 2, tea: 1 }`. The type is `Record<string, number>`.
- Calculate in cents.
- After sending, `App` shows something else completely. An early `return` helps.

## One solution

`src/drinks.ts`:

```ts
// src/drinks.ts
export type Drink = { id: string; name: string; cents: number };

export const drinks: Drink[] = [
  { id: "espresso", name: "Espresso", cents: 200 },
  { id: "latte", name: "Latte", cents: 350 },
  { id: "mocha", name: "Mocha", cents: 400 },
  { id: "tea", name: "Black tea", cents: 250 },
  { id: "iced-tea", name: "Iced tea", cents: 300 },
];

export function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}
```

`src/Button.tsx`:

```tsx
// src/Button.tsx
import type { ComponentProps } from "react";

export default function Button({ className = "", ...rest }: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-lg bg-amber-800 px-4 py-2 font-semibold text-white hover:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 ${className}`}
      {...rest}
    />
  );
}
```

`src/DrinkList.tsx`:

```tsx
// src/DrinkList.tsx
import { useState } from "react";
import Button from "./Button.tsx";
import { drinks, formatPrice } from "./drinks.ts";

export default function DrinkList({ onAdd }: { onAdd: (id: string) => void }) {
  const [search, setSearch] = useState("");

  const word = search.trim().toLowerCase();
  const visible = drinks.filter((drink) => drink.name.toLowerCase().includes(word));

  return (
    <section>
      <h2 className="text-2xl font-bold">Drinks</h2>

      <label className="mt-4 block font-medium" htmlFor="search">
        Search
      </label>
      <input
        className="mt-1 w-full rounded-lg border border-gray-500 px-3 py-2"
        id="search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      {visible.length === 0 ? (
        <p className="mt-4 text-gray-600">We have no drink with this name.</p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-200">
          {visible.map((drink) => (
            <li key={drink.id} className="flex items-center gap-4 py-3">
              <span className="flex-1 font-medium">{drink.name}</span>
              <span className="tabular-nums">{formatPrice(drink.cents)}</span>
              <Button onClick={() => onAdd(drink.id)} aria-label={`Add ${drink.name}`}>
                Add
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

`src/Cart.tsx`:

```tsx
// src/Cart.tsx
import { drinks, formatPrice } from "./drinks.ts";

export type CartContent = Record<string, number>;

type CartProps = {
  content: CartContent;
  onChangeCount: (id: string, change: number) => void;
};

const roundButton =
  "size-9 cursor-pointer rounded-full border border-amber-800 font-bold text-amber-900 hover:bg-amber-100";

export default function Cart({ content, onChangeCount }: CartProps) {
  const lines = drinks
    .map((drink) => ({ ...drink, count: content[drink.id] ?? 0 }))
    .filter((line) => line.count > 0);

  const total = lines.reduce((sum, line) => sum + line.cents * line.count, 0);

  return (
    <section>
      <h2 className="text-2xl font-bold">Your cart</h2>

      {lines.length === 0 ? (
        <p className="mt-4 text-gray-600">It is still empty.</p>
      ) : (
        <ul className="mt-4 divide-y divide-gray-200">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-3 py-3">
              <span className="flex-1 font-medium">{line.name}</span>
              <button className={roundButton} onClick={() => onChangeCount(line.id, -1)} aria-label={`One ${line.name} less`}>
                −
              </button>
              <span className="w-6 text-center tabular-nums">{line.count}</span>
              <button className={roundButton} onClick={() => onChangeCount(line.id, 1)} aria-label={`One ${line.name} more`}>
                +
              </button>
              <span className="w-16 text-right tabular-nums">{formatPrice(line.cents * line.count)}</span>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-4 flex justify-between border-t border-gray-300 pt-4 text-lg font-bold" role="status">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </p>
    </section>
  );
}
```

`src/OrderForm.tsx`:

```tsx
// src/OrderForm.tsx
import type { SubmitEvent } from "react";
import Button from "./Button.tsx";

export default function OrderForm({ onOrder }: { onOrder: (name: string) => void }) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (name !== "") onOrder(name);
  }

  return (
    <form className="mt-6" onSubmit={handleSubmit}>
      <label className="block font-medium" htmlFor="name">
        Your name
      </label>
      <div className="mt-1 flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-lg border border-gray-500 px-3 py-2"
          id="name"
          name="name"
          autoComplete="given-name"
          required
        />
        <Button type="submit">Order now</Button>
      </div>
    </form>
  );
}
```

`src/App.tsx`:

```tsx
// src/App.tsx
import { useState } from "react";
import Button from "./Button.tsx";
import Cart, { type CartContent } from "./Cart.tsx";
import DrinkList from "./DrinkList.tsx";
import OrderForm from "./OrderForm.tsx";

export default function App() {
  const [cart, setCart] = useState<CartContent>({});
  const [orderedBy, setOrderedBy] = useState<string | null>(null);

  const isEmpty = Object.values(cart).every((count) => count === 0);

  function changeCount(id: string, change: number) {
    const count = (cart[id] ?? 0) + change;
    setCart({ ...cart, [id]: Math.max(0, count) });
  }

  function order(name: string) {
    setOrderedBy(name);
    setCart({});
  }

  if (orderedBy !== null) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center text-gray-900">
        <h1 className="text-3xl font-bold">Thank you, {orderedBy}!</h1>
        <p className="mt-2 text-gray-600">Your drinks will be ready in five minutes.</p>
        <Button className="mt-6" onClick={() => setOrderedBy(null)}>
          Order something else
        </Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-gray-900">
      <h1 className="text-4xl font-bold text-amber-900">Bean &amp; Cup</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <DrinkList onAdd={(id) => changeCount(id, 1)} />
        <div>
          <Cart content={cart} onChangeCount={changeCount} />
          {!isEmpty && <OrderForm onOrder={order} />}
        </div>
      </div>
    </main>
  );
}
```

## Look at it again

- **Only three states in the whole app.** Everything else is calculated. So the total can never be wrong.
- **`changeCount` can do everything.** Adding is `+1`, and the minus button is `-1`. One function, one place for mistakes.
- **`[id]: ...`** in square brackets means: "take the **value** of `id` as the name of the field".
- **`Math.max(0, count)`** makes sure that there is never a negative number.
- **The search word stays in `DrinkList`.** Nobody else needs it.
- **The buttons have clear names** for screen readers, such as "One latte less". A single "−" would be a riddle.

## Check it

- [ ] Add a latte twice, and take one away again. Is the total right?
- [ ] Press minus until it is zero. Does the drink disappear?
- [ ] Search for "tea". Do you see two drinks? Does the cart stay as it was?
- [ ] Send the form without a name. Does the browser stop you?
- [ ] After ordering, go back. Is the cart empty?
- [ ] Can you do everything with the keyboard?

## Make it better

1. From five drinks on, one is free (the cheapest). Where do you calculate this?
2. Add the size "small" or "large" with different prices. How does the cart have to change?
3. Remember the cart in `localStorage`. You will learn the right way in the next part.
