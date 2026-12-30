---
title: 'Project: menu page'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Your first React app: the menu of the coffee shop. Nothing can be clicked yet. The goal is to **cut a page into components** and to fill them with data.

## What it does

- It shows all drinks, sorted into groups: hot and cold.
- Each drink has a name, a description and a price.
- New drinks get a label, and drinks that are sold out look pale.
- If a group is empty, it is not shown at all.

## What you practise

Components, props with types, `children`, `map` with `key`, conditions, and Tailwind in components.

## Plan first

Draw the page on paper, and draw a **box** around each piece. Each box becomes a component:

```text
+- App ------------------------------------------+
|  Bean & Cup                                    |
|  +- Group "Hot" -----------------------------+ |
|  | +- DrinkCard ---+   +- DrinkCard ---+     | |
|  | | Latte   3.50  |   | Mocha   4.00  |     | |
|  | |         [New] |   |    [Sold out] |     | |
|  | +---------------+   +---------------+     | |
|  +-------------------------------------------+ |
|  +- Group "Cold" ----------------------------+ |
|  ...                                           |
+------------------------------------------------+
```

This is the most important skill in React. Take your time for it.

Then ask for each box: **what does it have to know?** Those are its props.

## Build it step by step

1. Write the type `Drink` and a list of drinks in its own file.
2. Write `DrinkCard` with **one** fixed drink. Make it beautiful.
3. Give it the drink as a prop.
4. Write `Group` with a title and a list.
5. In `App`, show the two groups.

## Hints

- Start with something that is fixed, and make it flexible afterwards.
- Write prices in cents and format them in one single place.
- For two groups you do not need two components. You need **one** component with two different lists.

## One solution

`src/drinks.ts`:

```ts
// src/drinks.ts
export type Drink = {
  id: string;
  name: string;
  description: string;
  cents: number;
  group: "hot" | "cold";
  isNew?: boolean;
  soldOut?: boolean;
};

export const drinks: Drink[] = [
  { id: "espresso", name: "Espresso", description: "Small and strong.", cents: 200, group: "hot" },
  { id: "latte", name: "Latte", description: "Espresso with a lot of warm milk.", cents: 350, group: "hot" },
  { id: "chai", name: "Chai latte", description: "Black tea, milk and spices.", cents: 380, group: "hot", isNew: true },
  { id: "mocha", name: "Mocha", description: "Coffee and chocolate.", cents: 400, group: "hot", soldOut: true },
  { id: "cold-brew", name: "Cold brew", description: "Twelve hours in cold water.", cents: 400, group: "cold" },
  { id: "iced-tea", name: "Iced tea", description: "With lemon and mint.", cents: 300, group: "cold", isNew: true },
];
```

`src/DrinkCard.tsx`:

```tsx
// src/DrinkCard.tsx
import type { ReactNode } from "react";
import type { Drink } from "./drinks.ts";

function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}

function Label({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-900">{children}</span>;
}

export default function DrinkCard({ drink }: { drink: Drink }) {
  return (
    <li className={`flex flex-col rounded-2xl border border-gray-200 p-5 ${drink.soldOut ? "bg-gray-100" : "bg-white"}`}>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold">{drink.name}</h3>
        <p className="font-semibold tabular-nums">{formatPrice(drink.cents)}</p>
      </div>
      <p className="mt-1 text-gray-600">{drink.description}</p>
      <div className="mt-auto flex gap-2 pt-3 empty:hidden">
        {drink.isNew && <Label>New</Label>}
        {drink.soldOut && <Label>Sold out</Label>}
      </div>
    </li>
  );
}
```

`src/Group.tsx`:

```tsx
// src/Group.tsx
import DrinkCard from "./DrinkCard.tsx";
import type { Drink } from "./drinks.ts";

type GroupProps = {
  title: string;
  drinks: Drink[];
};

export default function Group({ title, drinks }: GroupProps) {
  if (drinks.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {drinks.map((drink) => (
          <DrinkCard key={drink.id} drink={drink} />
        ))}
      </ul>
    </section>
  );
}
```

`src/App.tsx`:

```tsx
// src/App.tsx
import { drinks } from "./drinks.ts";
import Group from "./Group.tsx";

export default function App() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-gray-900">
      <h1 className="text-4xl font-bold text-amber-900">Bean &amp; Cup</h1>
      <p className="mt-2 text-gray-600">Everything is made fresh for you.</p>

      <Group title="Hot drinks" drinks={drinks.filter((drink) => drink.group === "hot")} />
      <Group title="Cold drinks" drinks={drinks.filter((drink) => drink.group === "cold")} />
    </main>
  );
}
```

## Look at it again

- **`App` has only a few lines.** You can read it like a table of contents.
- **`Label` is not exported.** Only `DrinkCard` needs it, so it lives in the same file. If another component needs it later, move it out.
- **The price is formatted in one place.** If the shop wants to show dollars, you change one line.
- **Data and look are separate.** Someone who knows no React could change `drinks.ts`.
- **"Sold out" is a word and not only a colour.** Everybody understands it.

## Check it

- [ ] Is there no warning in the Console? A missing `key` would show up there.
- [ ] Add a drink. Did you have to change only `drinks.ts`?
- [ ] Remove all cold drinks. Does the title disappear too?
- [ ] Write `group: "warm"` in one drink. Does TypeScript complain?
- [ ] Look at the page on a narrow screen.

## Make it better

1. Show the cheapest drink in a special box at the top.
2. Add a third group, "Snacks". What do you have to change?
3. Give `Group` a prop `children` for a short text below the title.
