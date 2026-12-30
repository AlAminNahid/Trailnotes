---
title: Your own hooks
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You have written the same three lines with `useState` and `useEffect` in two components. With a component, you can share a piece of the **page**. With your own hook, you share a piece of **behaviour**.

## Think of a recipe card

You have a very good way to make milk foam. You write it on a card. Now you can use it for the latte, for the cappuccino and for the cocoa. Each drink gets **its own** foam, but the way is the same. A hook is such a card.

## The first hook

A switch that is on or off. You need this again and again: open menu, visible password, dark mode.

```tsx
import { useState } from "react";

function useToggle(start = false) {
  const [isOn, setIsOn] = useState(start);
  const toggle = () => setIsOn((current) => !current);
  return [isOn, toggle] as const;
}

export default function App() {
  const [isOpen, toggleOpen] = useToggle();
  const [isLoud, toggleLoud] = useToggle(true);

  return (
    <>
      <button onClick={toggleOpen}>{isOpen ? "Close" : "Open"} the menu</button>
      <button onClick={toggleLoud}>{isLoud ? "Music on" : "Music off"}</button>
    </>
  );
}
```

There are only two rules:

1. It is a normal function whose name begins with **`use`**. This is how React and the linter recognise it.
2. The rule for hooks applies to it too: only at the top, and never in an `if`.

**Each call has its own memory.** `isOpen` and `isLoud` know nothing of each other. A hook shares the **recipe**, and not the milk.

(`as const` tells TypeScript that these are exactly two things in this order. Otherwise, it would think: "a list in which each thing could be a boolean or a function".)

## Remembering in `localStorage`

```tsx
import { useEffect, useState } from "react";

function useSavedText(key: string, start: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) ?? start);

  useEffect(() => {
    localStorage.setItem(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}

export default function App() {
  const [name, setName] = useSavedText("guest-name", "");

  return (
    <>
      <label htmlFor="name">Your name</label>
      <input id="name" value={name} onChange={(event) => setName(event.target.value)} />
    </>
  );
}
```

From outside, it looks exactly like `useState`. But the name is still there after a reload. The component does not have to know **how** this works. This is the greatest advantage of hooks: a difficult thing gets a simple name.

Why is an effect right here? `localStorage` is outside of React.

## Waiting until somebody stops typing

Do you remember the debounce from the book search? As a hook, it is short and can be used everywhere:

```tsx
import { useEffect, useState } from "react";

function useDebounced<T>(value: T, milliseconds: number): T {
  const [late, setLate] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setLate(value), milliseconds);
    return () => clearTimeout(id);
  }, [value, milliseconds]);

  return late;
}

export default function App() {
  const [word, setWord] = useState("");
  const lateWord = useDebounced(word, 400);

  return (
    <>
      <input aria-label="Search" value={word} onChange={(event) => setWord(event.target.value)} />
      <p>Searching for: {lateWord}</p>
    </>
  );
}
```

With each letter, the cleaning function stops the old alarm clock, and a new one starts. Only when it is quiet for 400 milliseconds does `lateWord` change.

`<T>` is a generic: the hook works with a text, a number or anything else.

## When should I write a hook?

- **The same behaviour in two or three components.**
- **A component is hard to read** because there is so much technique in it. A hook such as `useOrders()` hides it behind a good name.

When not?

- **For a normal calculation.** A function without hooks inside is just a function. Call it `formatPrice` and not `useFormatPrice`.
- **"Perhaps I need it one day."** Wait until you do.

## Good names

A good hook says **what** it is about: `useOnlineStatus`, `useCart`, `useDebounced`. Names such as `useMount` or `useData` say nothing.

## Hooks from others

You do not have to write everything yourself. Good collections are, for example, **usehooks-ts** and **@uidotdev/usehooks**. Read the code of a hook before you use it. Most of them are short, and you learn a lot from them.

## Common mistakes

- **The name does not begin with `use`.** Then the linter cannot help you.
- **Expecting that two components share the state,** because they use the same hook. For that you need a common parent, or context.
- **One giant hook** for everything. Hooks should be small, too.

## Check yourself

1. What does a hook share: the state or the behaviour?
2. Must a function that only formats a price begin with `use`?
3. Two components call `useToggle`. The first one switches it on. What happens in the second one?
4. Why does `useSavedText` take a function for its start value?

## Answers

1. The behaviour. Each component gets its own state.
2. No. It uses no hooks, so it is a normal function.
3. Nothing. Each has its own memory.
4. So that `localStorage` is read only the first time, and not in every run.
