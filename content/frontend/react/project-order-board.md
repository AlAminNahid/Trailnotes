---
title: 'Project: order board'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The last project is for the people **behind** the counter: a board with all orders. New orders come in on the left, move to the right step by step, and disappear when they have been collected. This is how many tools look that you know from work.

## What it does

- There are three columns: **Waiting**, **Making** and **Ready**.
- New orders are entered with a form.
- A button moves an order to the next column. From "Ready", it is collected.
- "Undo" takes back the last step.
- A filter shows only orders to take away.
- Everything is still there after a reload.
- The page can be light or dark, and it remembers the choice.

## What you practise

A reducer with typed actions, context, your own hooks, effects for saving, forms, checking stored data, and a clear structure.

## Plan first

**The state of the board.** We need the orders. For "Undo", we also need the older versions. So:

```ts
type Order = { id: string; guest: string; drink: string; toGo: boolean; status: "waiting" | "making" | "ready" };

type Board = {
  orders: Order[];
  past: Order[][];
};
```

`past` is a list of old lists. "Undo" takes the last one. This is so easy only because we **never change the old list**.

**What can happen?** These are the actions: `ordered`, `moved`, `undone`.

**Who needs it?** The form, the columns and the undo button. They are far apart, so we use context.

| File | Job |
| --- | --- |
| `board.ts` | Types and the reducer, without React |
| `BoardContext.tsx` | State, saving and the hook `useBoard` |
| `useTheme.ts` | Light and dark |
| `OrderForm.tsx`, `Column.tsx`, `App.tsx` | The page |

## Build it step by step

1. Write `board.ts` and test the reducer in your head: what comes out of which action?
2. Show three fixed orders in three columns.
3. Connect the reducer, and make the buttons work.
4. Add the form.
5. Add "Undo".
6. Add saving, and then the theme.

## Hints

- `Record<Status, string>` is good for a table with the texts of the buttons.
- For "Undo", keep only the last 20 versions, so the memory does not grow for ever.
- The dark mode works as in *Dark mode* in the Tailwind notes: a class on `<html>`.

## One solution

`src/index.css`:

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
  --color-on-brand: light-dark(#ffffff, #1c1917);
}

:root {
  color-scheme: light;
}

.dark {
  color-scheme: dark;
}
```

`src/board.ts`:

```ts
// src/board.ts
export const statuses = ["waiting", "making", "ready"] as const;
export type Status = (typeof statuses)[number];

export type Order = {
  id: string;
  guest: string;
  drink: string;
  toGo: boolean;
  status: Status;
};

export type Board = {
  orders: Order[];
  past: Order[][];
};

export type Action =
  | { type: "ordered"; order: Omit<Order, "status"> }
  | { type: "moved"; id: string }
  | { type: "undone" };

const nextStatus: Record<Status, Status | null> = {
  waiting: "making",
  making: "ready",
  ready: null,
};

function changeOrders(board: Board, orders: Order[]): Board {
  return { orders, past: [...board.past, board.orders].slice(-20) };
}

export function boardReducer(board: Board, action: Action): Board {
  switch (action.type) {
    case "ordered":
      return changeOrders(board, [...board.orders, { ...action.order, status: "waiting" }]);

    case "moved": {
      const orders = board.orders.flatMap((order) => {
        if (order.id !== action.id) return [order];
        const next = nextStatus[order.status];
        return next === null ? [] : [{ ...order, status: next }];
      });
      return changeOrders(board, orders);
    }

    case "undone": {
      const previous = board.past.at(-1);
      if (!previous) return board;
      return { orders: previous, past: board.past.slice(0, -1) };
    }
  }
}

function isOrder(value: unknown): value is Order {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "guest" in value &&
    typeof value.guest === "string" &&
    "drink" in value &&
    typeof value.drink === "string" &&
    "toGo" in value &&
    typeof value.toGo === "boolean" &&
    "status" in value &&
    statuses.some((status) => status === value.status)
  );
}

export function readOrders(text: string | null): Order[] {
  try {
    const value: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(value) ? value.filter(isOrder) : [];
  } catch {
    return [];
  }
}
```

`src/BoardContext.tsx`:

```tsx
// src/BoardContext.tsx
import { createContext, use, useEffect, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import { boardReducer, readOrders, type Action, type Board } from "./board.ts";

type BoardContextValue = { board: Board; dispatch: Dispatch<Action> };

const BoardContext = createContext<BoardContextValue | null>(null);

function createBoard(): Board {
  return { orders: readOrders(localStorage.getItem("orders")), past: [] };
}

export function BoardProvider({ children }: { children: ReactNode }) {
  const [board, dispatch] = useReducer(boardReducer, null, createBoard);

  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(board.orders));
  }, [board.orders]);

  return <BoardContext value={{ board, dispatch }}>{children}</BoardContext>;
}

export function useBoard(): BoardContextValue {
  const value = use(BoardContext);
  if (value === null) throw new Error("useBoard must be used inside <BoardProvider>");
  return value;
}
```

`src/useTheme.ts`:

```ts
// src/useTheme.ts
import { useEffect, useState } from "react";

function readTheme(): boolean {
  const saved = localStorage.getItem("theme");
  if (saved !== null) return saved === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function useTheme() {
  const [isDark, setIsDark] = useState(readTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  function toggle() {
    localStorage.setItem("theme", isDark ? "light" : "dark");
    setIsDark(!isDark);
  }

  return [isDark, toggle] as const;
}
```

`src/Button.tsx`:

```tsx
// src/Button.tsx
import type { ComponentProps } from "react";

const looks = {
  main: "bg-brand text-on-brand",
  quiet: "border border-line bg-card text-ink hover:border-brand",
};

type ButtonProps = ComponentProps<"button"> & { look?: keyof typeof looks };

export default function Button({ look = "main", ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-lg px-4 py-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 ${looks[look]}`}
      {...rest}
    />
  );
}
```

`src/OrderForm.tsx`:

```tsx
// src/OrderForm.tsx
import { useRef } from "react";
import type { SubmitEvent } from "react";
import { useBoard } from "./BoardContext.tsx";
import Button from "./Button.tsx";

const drinks = ["Espresso", "Latte", "Mocha", "Tea"];
const fieldLook = "mt-1 w-full rounded-lg border border-ink-soft bg-card px-3 py-2 text-ink";

export default function OrderForm() {
  const { dispatch } = useBoard();
  const guestField = useRef<HTMLInputElement>(null);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const guest = String(data.get("guest") ?? "").trim();
    if (guest === "") return;

    dispatch({
      type: "ordered",
      order: {
        id: crypto.randomUUID(),
        guest,
        drink: String(data.get("drink")),
        toGo: data.get("toGo") === "on",
      },
    });

    form.reset();
    guestField.current?.focus();
  }

  return (
    <form className="grid gap-4 rounded-2xl border border-line bg-card p-5 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end" onSubmit={handleSubmit}>
      <div>
        <label className="font-medium" htmlFor="guest">
          Guest
        </label>
        <input className={fieldLook} id="guest" name="guest" ref={guestField} autoComplete="off" maxLength={40} required />
      </div>
      <div>
        <label className="font-medium" htmlFor="drink">
          Drink
        </label>
        <select className={fieldLook} id="drink" name="drink">
          {drinks.map((drink) => (
            <option key={drink}>{drink}</option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 py-2">
        <input type="checkbox" name="toGo" /> To go
      </label>
      <Button type="submit">Add order</Button>
    </form>
  );
}
```

`src/Column.tsx`:

```tsx
// src/Column.tsx
import type { Order, Status } from "./board.ts";
import { useBoard } from "./BoardContext.tsx";
import Button from "./Button.tsx";

const titles: Record<Status, string> = { waiting: "Waiting", making: "Making", ready: "Ready" };
const buttonTexts: Record<Status, string> = { waiting: "Start", making: "Finished", ready: "Collected" };

export default function Column({ status, orders }: { status: Status; orders: Order[] }) {
  const { dispatch } = useBoard();

  return (
    <section aria-labelledby={`title-${status}`}>
      <h2 className="text-lg font-bold" id={`title-${status}`}>
        {titles[status]} ({orders.length})
      </h2>

      {orders.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-line p-5 text-ink-soft">Nothing here</p>
      ) : (
        <ul className="mt-3 grid gap-3">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-line bg-card p-5">
              <h3 className="font-semibold wrap-break-word">{order.guest}</h3>
              <p className="text-ink-soft">
                {order.drink}
                {order.toGo && ", to go"}
              </p>
              <div className="mt-3">
                <Button
                  look="quiet"
                  onClick={() => dispatch({ type: "moved", id: order.id })}
                  aria-label={`${buttonTexts[status]}: ${order.drink} for ${order.guest}`}
                >
                  {buttonTexts[status]}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

`src/App.tsx`:

```tsx
// src/App.tsx
import { useState } from "react";
import { statuses } from "./board.ts";
import { BoardProvider, useBoard } from "./BoardContext.tsx";
import Button from "./Button.tsx";
import Column from "./Column.tsx";
import OrderForm from "./OrderForm.tsx";
import { useTheme } from "./useTheme.ts";

function BoardPage() {
  const { board, dispatch } = useBoard();
  const [isDark, toggleTheme] = useTheme();
  const [onlyToGo, setOnlyToGo] = useState(false);

  const visible = onlyToGo ? board.orders.filter((order) => order.toGo) : board.orders;

  return (
    <div className="min-h-dvh bg-page text-ink">
      <main className="mx-auto max-w-6xl px-4 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold">Order board</h1>
          <div className="flex flex-wrap gap-3">
            <Button look="quiet" onClick={() => dispatch({ type: "undone" })} disabled={board.past.length === 0}>
              Undo
            </Button>
            <Button look="quiet" onClick={toggleTheme}>
              {isDark ? "Light" : "Dark"} mode
            </Button>
          </div>
        </header>

        <div className="mt-6">
          <OrderForm />
        </div>

        <label className="mt-6 flex items-center gap-2">
          <input type="checkbox" checked={onlyToGo} onChange={(event) => setOnlyToGo(event.target.checked)} />
          Show only orders to go
        </label>

        <div className="mt-6 grid items-start gap-6 md:grid-cols-3">
          {statuses.map((status) => (
            <Column key={status} status={status} orders={visible.filter((order) => order.status === status)} />
          ))}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BoardProvider>
      <BoardPage />
    </BoardProvider>
  );
}
```

## Look at it again

- **"Undo" needs only five lines.** Because every change makes a new list, the old one is still complete. This is the reward for never changing the state directly.
- **`board.ts` knows nothing about React.** You could test it with `node --test`, as in the expense tracker.
- **`flatMap`** is `map` in which one order may become none: an empty list `[]` means "gone".
- **`useReducer(boardReducer, null, createBoard)`**: the third value is a function that makes the first state. So `localStorage` is read only once.
- **Two tables with `Record<Status, ...>`.** If you add a new status, TypeScript shows you every place where a text is missing.
- **`statuses` is written down only once.** The columns, the type and the check of the stored data all come from it.
- **After adding, the cursor jumps back** to the name. In a real café, somebody enters fifty orders one after another.

## Check it

- [ ] Add three orders and move them. Do the numbers in the titles fit?
- [ ] Press "Undo" several times. Does it go back to the beginning? Is the button then switched off?
- [ ] Reload the page. Are the orders still there? (The way back is not. Do you see why?)
- [ ] Switch to dark, and reload. Did the page remember it?
- [ ] Write nonsense into `orders` in `localStorage`. Does the page still start?
- [ ] Can you do everything with the keyboard?
- [ ] Look at the board on a narrow screen.

## Make it better

1. Add "Redo". What do you have to remember for it?
2. Show how long an order has been waiting. Mark it after five minutes. (Do you need an effect?)
3. Add the status "problem". Follow the errors of TypeScript.
4. Write tests for `boardReducer`.
5. Later, with Next.js and a database, two people could work on the same board.

**You have made it.** You can plan a page, cut it into components, put the state in the right place and connect it with the outside world. This is React. Everything else is practice.
