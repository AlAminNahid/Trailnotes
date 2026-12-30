---
title: Zustand
reviewed: 2026-12-30
reviewEveryMonths: 6
---

**Zustand** is the German word for "state". It is a very small library with the same goal as Redux: shared data outside of your components. But it needs much less code. That is why it is popular in many new projects.

## Think of a whiteboard in the kitchen

Redux was a warehouse with an office and slips. Zustand is a **whiteboard** on the kitchen wall. Everybody can look at it, and next to it hang a few **buttons**, such as "one more latte". There is no office and no slip. For a small team, this is often exactly right.

## Setting it up

```bash
npm install zustand
```

## The store is a hook

Here is the same cart as in the Redux note, in **one** file:

```ts
// src/cartStore.ts
import { create } from "zustand";

type Drink = { id: string; name: string; cents: number };
type Item = Drink & { count: number };

type CartStore = {
  items: Item[];
  add: (drink: Drink) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartStore>()((set) => ({
  items: [],

  add: (drink) =>
    set((state) => {
      const exists = state.items.some((item) => item.id === drink.id);
      if (!exists) return { items: [...state.items, { ...drink, count: 1 }] };
      return {
        items: state.items.map((item) => (item.id === drink.id ? { ...item, count: item.count + 1 } : item)),
      };
    }),

  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),

  clear: () => set({ items: [] }),
}));
```

Go through it slowly:

- **`create`** makes the store and gives you back a **hook**.
- Data and functions stand **together** in one object.
- **`set`** changes something. You give it only **the part that is new**, and Zustand keeps the rest. So `set({ items: [] })` does not delete the functions.
- If the new value depends on the old one, pass a function: `set((state) => ...)`. You know this from `useState`.

**Here the old rule is true again:** never change the list directly. No `push`! There is no Immer in the background, as there is in Redux Toolkit. (You can add it if you like.)

And why the strange `create<CartStore>()(...)` with an extra pair of brackets? TypeScript needs it to find all the types. Just get used to it.

## Using it

```tsx
// src/App.tsx
import { useCartStore } from "./cartStore.ts";

const drinks = [
  { id: "latte", name: "Latte", cents: 350 },
  { id: "tea", name: "Tea", cents: 250 },
];

function CartInfo() {
  const count = useCartStore((state) => state.items.reduce((sum, item) => sum + item.count, 0));
  return <p>In the cart: {count}</p>;
}

export default function App() {
  const items = useCartStore((state) => state.items);
  const add = useCartStore((state) => state.add);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);

  return (
    <>
      <CartInfo />
      {drinks.map((drink) => (
        <button key={drink.id} onClick={() => add(drink)}>
          Add {drink.name}
        </button>
      ))}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.count} x {item.name} <button onClick={() => remove(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <button onClick={clear}>Empty the cart</button>
    </>
  );
}
```

There is **no provider** and no `dispatch`. You import the hook and take what you need.

## Take only what you need

This is the most important habit with Zustand:

```tsx
// src/ClearButton.tsx
import { useCartStore } from "./cartStore.ts";

export function ClearButton() {
  const clear = useCartStore((state) => state.clear);
  return <button onClick={clear}>Empty</button>;
}

export function ClearButtonSlow() {
  const { clear } = useCartStore(); // takes everything
  return <button onClick={clear}>Empty</button>;
}
```

The first button only watches `clear`, which never changes. So it does not run again when somebody adds a drink. The second one watches **the whole store** and runs again with every change.

### Several values at once

You could write one line for each value, as above. If you want them in one object, use `useShallow`:

```tsx
// src/Buttons.tsx
import { useShallow } from "zustand/react/shallow";
import { useCartStore } from "./cartStore.ts";

export function Buttons() {
  const { add, clear } = useCartStore(useShallow((state) => ({ add: state.add, clear: state.clear })));

  return (
    <>
      <button onClick={() => add({ id: "mocha", name: "Mocha", cents: 400 })}>Mocha</button>
      <button onClick={clear}>Empty</button>
    </>
  );
}
```

Why is this necessary? `{ add: ..., clear: ... }` is a **new** object every time. Without `useShallow`, React would think that something changes all the time. In the end, you get the error "Maximum update depth exceeded". `useShallow` looks **into** the object and compares its content.

The same is true for `filter` and `map` in a selector. Pick the list first, and filter it in the component.

## Remembering after a reload

Zustand has a helper for `localStorage`. You put it around your store:

```tsx
// src/SettingsApp.tsx
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Settings = {
  size: "small" | "large";
  setSize: (size: "small" | "large") => void;
};

const useSettings = create<Settings>()(
  persist(
    (set) => ({
      size: "small",
      setSize: (size) => set({ size }),
    }),
    { name: "coffee-settings" },
  ),
);

export default function SettingsApp() {
  const size = useSettings((state) => state.size);
  const setSize = useSettings((state) => state.setSize);

  return (
    <button onClick={() => setSize(size === "small" ? "large" : "small")}>My usual size: {size}</button>
  );
}
```

`name` is the name in `localStorage`. Reading and saving happen by themselves.

If you change the shape of your data one day, visitors still have the old data. For this, `persist` has the options `version` and `migrate`.

## Waiting for something

A function in the store may be `async`. You simply call `set` when you are ready:

```tsx
// src/DayApp.tsx
import { create } from "zustand";

type DayStore = {
  drink: string | null;
  isLoading: boolean;
  load: () => Promise<void>;
};

const useDayStore = create<DayStore>()((set) => ({
  drink: null,
  isLoading: false,
  load: async () => {
    set({ isLoading: true });
    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ drink: "Pumpkin latte", isLoading: false });
  },
}));

export default function DayApp() {
  const drink = useDayStore((state) => state.drink);
  const isLoading = useDayStore((state) => state.isLoading);
  const load = useDayStore((state) => state.load);

  return (
    <>
      <button onClick={load} disabled={isLoading}>Drink of the day</button>
      <p>{isLoading ? "Loading…" : (drink ?? "Not loaded yet")}</p>
    </>
  );
}
```

For data from a server, TanStack Query is still the better choice. It also remembers, tries again and refreshes. A good team is: **TanStack Query for data from the server, and Zustand for the rest.**

## Context, Zustand or Redux Toolkit?

| | Context | Zustand | Redux Toolkit |
| --- | --- | --- | --- |
| **Install something?** | No | A tiny package | Two bigger packages |
| **How much code?** | Little | Very little | More, but clearly ordered |
| **Provider needed?** | Yes | No | Yes |
| **Who runs again?** | All listeners | Only those whose part has changed | Only those whose part has changed |
| **Rules for the team** | None | Few | Clear and fixed |
| **Looking back in time** | No | Possible with an extra helper | Built in |
| **Good for** | Things that rarely change: language, theme, login | Small and medium apps | Big apps, many people, existing Redux projects |

If you are not sure, go in this order:

1. `useState`, and lift it up if necessary.
2. Context, if many need it and it rarely changes.
3. **Zustand**, if a lot changes and many need it.
4. **Redux Toolkit**, if your team needs fixed rules and a complete history, or if the project already uses it.

And at work, the most important answer is often: **take what the project already has.**

## Common mistakes

- **`useCartStore()` without a selector.** The component then runs with every change.
- **`state.items.push(...)`.** The page does not change.
- **A new object in the selector** without `useShallow`.
- **One huge store for everything.** Make several small ones: one for the cart, one for the settings.
- **Everything into the store.** The text of a field and an open menu still belong into `useState`.

## Check yourself

1. What does `create` give you back?
2. You write `set({ items: [] })`. Are the functions in the store gone now?
3. Why is `useCartStore((state) => state.clear)` better than `const { clear } = useCartStore()`?
4. Your company has a big app with Redux Toolkit. Should you use Zustand for a new page?

## Answers

1. A hook with which every component can use the store.
2. No. `set` changes only what you give it and keeps the rest.
3. The component watches only this one part, so it does not run again with every other change.
4. Better not. Two ways for the same job confuse everybody. Take what the project already has.
