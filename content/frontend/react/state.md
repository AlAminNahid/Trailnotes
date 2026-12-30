---
title: 'State: the memory of a component'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A component should remember something: how many cups are in the cart, whether the menu is open. For this there is **state**. It is the most important idea in React.

## Think of a scoreboard

At a football match, the **scoreboard** shows the score. When a goal is scored, somebody changes the number, and everybody in the stadium sees it at once.

If the referee only changes the number **in their head**, nobody sees anything. State is the scoreboard, and a normal variable is the number in somebody's head.

## Why a normal variable is not enough

```tsx
export default function App() {
  let cups = 0;

  function add() {
    cups = cups + 1;
    console.log(cups);
  }

  return <button onClick={add}>Cups: {cups}</button>;
}
```

You click, and in the Console the number gets bigger. But on the page there is always 0. There are two reasons:

1. React does not **notice** that something has changed.
2. If React runs the function again, `let cups = 0` starts at 0 again.

## `useState`

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  return <button onClick={() => setCups(cups + 1)}>Cups: {cups}</button>;
}
```

Now it works. Go through the line in the middle slowly:

- **`useState(0)`**: "I need a place in the memory. At the beginning, there is a 0 in it."
- **`cups`**: the value at the moment.
- **`setCups`**: the function with which you change it.

The square brackets unpack a list with two things. You choose the names yourself. Nearly everybody writes `something` and `setSomething`.

## What happens at a click?

```text
click --> setCups(1) --> React remembers the 1
                     --> React runs App() again
                     --> now useState gives back 1
                     --> the new picture says "Cups: 1"
                     --> React changes the text on the page
```

"React runs your function again" is called **rendering**. This is the heart of React: **whenever the state changes, your function runs again and describes the page anew.**

## Never change it directly

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  function add() {
    cups = cups + 1; // error
    setCups(cups);
  }

  return <button onClick={add}>{cups}</button>;
}
```

```text
Cannot assign to 'cups' because it is a constant.
```

It is a `const` for a good reason. Only `setCups` tells React that something has happened.

## Inside one run, the value stays the same

This surprises everybody at first:

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  function addThree() {
    setCups(cups + 1);
    setCups(cups + 1);
    setCups(cups + 1);
  }

  return <button onClick={addThree}>Cups: {cups}</button>;
}
```

After one click, there is **1** and not 3! Why?

Think of a **photo**. During this run, `cups` is a photo with a 0 on it. `setCups` orders a new photo, but the one in your hand does not change. So you say three times: "0 + 1".

If the new value depends on the **old one**, pass a function:

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  function addThree() {
    setCups((current) => current + 1);
    setCups((current) => current + 1);
    setCups((current) => current + 1);
  }

  return <button onClick={addThree}>Cups: {cups}</button>;
}
```

Now React does them one after another and always gives you the newest value. The result is 3.

For the same reason, a `console.log(cups)` directly after `setCups(...)` still shows the **old** value.

## Several pieces of state

You may use `useState` as often as you like:

```tsx
import { useState } from "react";

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [size, setSize] = useState<"small" | "large">("small");

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Hide" : "Show"} the options</button>
      {isOpen && (
        <p>
          Size: {size} <button onClick={() => setSize("large")}>Make it large</button>
        </p>
      )}
    </>
  );
}
```

**And the types?** For `useState(false)`, TypeScript sees `boolean` by itself. If there are more possibilities than the first value shows, write them in angle brackets: `useState<"small" | "large">("small")` or `useState<Drink | null>(null)`.

## Each component has its own memory

```tsx
import { useState } from "react";

function Counter({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{name}: {count}</button>;
}

export default function App() {
  return (
    <>
      <Counter name="Latte" /> <Counter name="Tea" />
    </>
  );
}
```

If you click "Latte", "Tea" stays at 0. Both use the same stamp, but each has its own scoreboard.

## The rule for hooks

Functions that begin with `use` are called **hooks**. For them, there is one strict rule:

**Always call them at the top of the component. Never in an `if`, in a loop or in an event function.**

React recognises your states by their **order**: the first, the second, the third. If one is missing sometimes, everything gets mixed up.

## Do not store what you can calculate

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(1);
  const total = cups * 3.5;

  return (
    <p>
      <button onClick={() => setCups(cups + 1)}>One more</button> {cups} cups cost {total.toFixed(2)} €
    </p>
  );
}
```

`total` needs no state. It follows from `cups` and is calculated again in every run. If you stored it as well, you would have to change two things each time, and one day you would forget one.

## Common mistakes

- **A normal variable and not state.** The page does not change.
- **`setCups(cups + 1)` several times in a row.** Use the form with a function.
- **Reading the new value directly after setting it.**
- **A hook in an `if`.**
- **State for things that you can calculate.**

## Check yourself

1. What two things does `useState` give you?
2. What does React do when you call `setCups`?
3. Why should you write `setCups((c) => c + 1)` when you do it twice in a row?
4. You have `firstName` and `lastName` as state. Do you need a state for `fullName`?

## Answers

1. The value at the moment, and a function to change it.
2. It remembers the new value, runs the component again and updates the page.
3. In one run, `cups` always stays the same. The function always gets the newest value.
4. No. Calculate it: `` const fullName = `${firstName} ${lastName}` ``.
