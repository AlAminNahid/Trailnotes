---
title: Thinking in React
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You know the building blocks now: components, props, state and events. The difficult question is another one: **where do I start?** This note gives you a recipe that works for every page.

## Think of cooking a new dish

A beginner puts everything into the pot at once. A cook looks at the recipe, prepares the ingredients, and then does one step after another. With React, it is the same: five steps, always in the same order.

## Our example

The owner wants a page for the table reservations of the evening:

```text
  [ ] Only free tables
  ------------------------
  Window
    Table 1    2 seats    free
    Table 2    4 seats    taken
  Garden
    Table 3    6 seats    free
  ------------------------
  2 tables are free
```

And this is the data:

```ts
type Table = { id: number; area: string; seats: number; isFree: boolean };

const tables: Table[] = [
  { id: 1, area: "Window", seats: 2, isFree: true },
  { id: 2, area: "Window", seats: 4, isFree: false },
  { id: 3, area: "Garden", seats: 6, isFree: true },
];
```

## Step 1: draw boxes

Draw a box around each piece and give it a name:

- `ReservationPage`: everything
  - `Filter`: the checkbox
  - `Area`: a title with its tables
    - `TableLine`: one line
  - `Summary`: the sentence at the bottom

## Step 2: build it without movement

First write everything with fixed data and props. **No state yet!** You think about the look first, and about the behaviour later. Doing both at once is too much.

## Step 3: find the state

Make a list of everything on the page, and ask three questions for each point:

1. Does it **never change**? Then it is not state.
2. Does it come from the parent as a **prop**? Then it is not state.
3. Can you **calculate** it from something else? Then it is not state.

What is left is state:

| Information | State? | Why? |
| --- | --- | --- |
| The list of tables | No | It does not change here |
| Is the checkbox ticked? | **Yes** | It changes, and nothing else tells us |
| The visible tables | No | From the list and the checkbox |
| "2 tables are free" | No | From the list |

One single state! Beginners would often have taken four.

## Step 4: where does it live?

Who needs the checkbox? `Filter` shows it, and the list depends on it. The nearest common parent is `ReservationPage`.

## Step 5: let it go up

`Filter` is a child, but the state is in the parent. So the parent passes down a function.

## The result

```tsx
import { useState } from "react";

type Table = { id: number; area: string; seats: number; isFree: boolean };

const tables: Table[] = [
  { id: 1, area: "Window", seats: 2, isFree: true },
  { id: 2, area: "Window", seats: 4, isFree: false },
  { id: 3, area: "Garden", seats: 6, isFree: true },
];

function Filter({ onlyFree, onChange }: { onlyFree: boolean; onChange: (value: boolean) => void }) {
  return (
    <label>
      <input type="checkbox" checked={onlyFree} onChange={(event) => onChange(event.target.checked)} />
      Only free tables
    </label>
  );
}

function TableLine({ table }: { table: Table }) {
  return (
    <li>
      Table {table.id}, {table.seats} seats, {table.isFree ? "free" : "taken"}
    </li>
  );
}

function Area({ name, tables }: { name: string; tables: Table[] }) {
  if (tables.length === 0) return null;
  return (
    <section>
      <h2>{name}</h2>
      <ul>
        {tables.map((table) => (
          <TableLine key={table.id} table={table} />
        ))}
      </ul>
    </section>
  );
}

export default function ReservationPage() {
  const [onlyFree, setOnlyFree] = useState(false);

  const visible = onlyFree ? tables.filter((table) => table.isFree) : tables;
  const freeCount = tables.filter((table) => table.isFree).length;
  const areas = [...new Set(tables.map((table) => table.area))];

  return (
    <main>
      <h1>Reservations</h1>
      <Filter onlyFree={onlyFree} onChange={setOnlyFree} />
      {areas.map((area) => (
        <Area key={area} name={area} tables={visible.filter((table) => table.area === area)} />
      ))}
      <p>{freeCount} tables are free</p>
    </main>
  );
}
```

`new Set(...)` throws out everything that appears twice, so each area comes only once.

Look at `ReservationPage`: at the top is the **state**, below it everything that is **calculated**, and then the **picture**. Many good components have this order.

## A component must be "pure"

This is a word that you will read often. It means: **with the same props and the same state, the same picture always comes out, and nothing else happens.**

So while React runs your component, do **not**:

- change something outside of it,
- save or send something,
- use the time or random numbers directly in it.

All this belongs into event functions, or into an effect (next note). Why is it so important? React may run your component as often as it wants. If each run orders a coffee, you will get a lot of coffee.

## How big should a component be?

There is no fixed number. These are signs that you should split it:

- You have to scroll to understand it.
- You need the word "and" to describe it: "It shows the list **and** sends the form **and**...".
- One part changes often, and the rest never.

And these are signs that you have split too much: you jump between ten tiny files to understand one page.

## Common mistakes

- **Starting with state.** First the fixed picture, then the memory.
- **Too much state.** Ask the three questions.
- **Planning everything perfectly before you begin.** Your first cut will not be the last one. That is normal.

## Check yourself

1. In which order do you build a page?
2. Which three questions help you to find the state?
3. A page shows a list and the text "5 results". Is the number 5 state?
4. What does "pure" mean?

## Answers

1. Draw boxes, build it without movement, find the state, find its place, and let the events go up.
2. Does it never change? Does it come as a prop? Can I calculate it?
3. No. It is the length of the list.
4. The same input always gives the same picture, and nothing else happens while it runs.
