---
title: Making React fast
reviewed: 2026-12-30
reviewEveryMonths: 6
---

React is fast, and most apps never have a problem. But one day, typing feels slow. This note shows you **how to find the reason**, and what helps.

## Think of a slow kitchen

The food takes a long time. Do you buy a new oven? First you **watch**: perhaps the oven is quick, and the cook runs to the cellar for every single egg. If you do not measure, you repair the wrong thing.

## What does React do at all?

When a state changes, React runs this component again **and everything below it**. This is called *rendering*. Most of the time, it takes less than a millisecond, and on the page React changes only what is really different.

So "it renders often" is **not** a problem. It is only one if rendering takes **long**.

## Measure first

1. Install the **React Developer Tools**.
2. Open the tab **Profiler** and press the round button.
3. Do what feels slow.
4. Stop. You see each component as a bar. The long ones are interesting.

And often the reason has nothing to do with React: a huge picture, a slow server, too much code at the start. The Network tab shows you this.

## Solution 1: move the state down

This is the simplest way, and it costs nothing. Here, everything runs again with every letter, even the slow list:

```tsx
import { useState } from "react";

function SlowList() {
  return <p>Imagine 1000 drinks here</p>;
}

export default function App() {
  const [text, setText] = useState("");
  return (
    <>
      <input aria-label="Note" value={text} onChange={(event) => setText(event.target.value)} />
      <SlowList />
    </>
  );
}
```

But the list does not need the text at all! Give the field its own component:

```tsx
import { useState } from "react";

function SlowList() {
  return <p>Imagine 1000 drinks here</p>;
}

function NoteField() {
  const [text, setText] = useState("");
  return <input aria-label="Note" value={text} onChange={(event) => setText(event.target.value)} />;
}

export default function App() {
  return (
    <>
      <NoteField />
      <SlowList />
    </>
  );
}
```

Now only `NoteField` runs again.

## Solution 2: do less

Nobody reads 5,000 lines. Show 50 and a button "More". For very long lists, there is **virtualisation**: only what is visible is drawn. A good library for this is TanStack Virtual.

## Solution 3: let typing go first

If the list has to follow the text, use `useDeferredValue`. It says: "This part may come a little later."

```tsx
import { useDeferredValue, useState } from "react";

const drinks = Array.from({ length: 500 }, (_, index) => `Drink ${index + 1}`);

function Results({ word }: { word: string }) {
  const visible = drinks.filter((drink) => drink.includes(word)).slice(0, 20);
  return (
    <ul>
      {visible.map((drink) => (
        <li key={drink}>{drink}</li>
      ))}
    </ul>
  );
}

export default function App() {
  const [word, setWord] = useState("");
  const lateWord = useDeferredValue(word);

  return (
    <>
      <input aria-label="Search" value={word} onChange={(event) => setWord(event.target.value)} />
      <Results word={lateWord} />
    </>
  );
}
```

The letters appear at once. React draws the results when it has time, and it interrupts this work if a new letter comes. (It helps only if `Results` does not run again without a reason. The next section is about this.)

## Solution 4: remembering, by hand or automatically

React can **remember** results and skip work if nothing has changed. For a long time, people did this by hand with three tools:

| Tool | What does it remember? |
| --- | --- |
| `memo(Component)` | A component: "same props, so do not run again" |
| `useMemo(() => ..., [a])` | The result of a slow calculation |
| `useCallback(fn, [a])` | A function |

```tsx
import { memo, useMemo, useState } from "react";

const numbers = Array.from({ length: 1000 }, (_, index) => index);

const Total = memo(function Total({ value }: { value: number }) {
  return <p>Total: {value}</p>;
});

export default function App() {
  const [limit, setLimit] = useState(10);
  const [isDark, setIsDark] = useState(false);

  const total = useMemo(
    () => numbers.filter((number) => number < limit).reduce((sum, number) => sum + number, 0),
    [limit],
  );

  return (
    <div className={isDark ? "bg-gray-900 text-white" : ""}>
      <button onClick={() => setLimit(limit + 10)}>More</button>
      <button onClick={() => setIsDark(!isDark)}>Light or dark</button>
      <Total value={total} />
    </div>
  );
}
```

If you change light and dark, the sum is not calculated again.

### The React Compiler

This is tiring, and it is easy to do it wrong. So there is now the **React Compiler**. It looks at your code while the app is being built and adds the remembering **by itself**. You write simple code, and it becomes fast.

It is stable since autumn 2025. How to switch it on depends on your tool and changes from time to time, so follow the [official guide](https://react.dev/learn/react-compiler/installation).

What does this mean for you?

- **With the compiler:** you hardly ever need `memo`, `useMemo` and `useCallback` any more. Just write normal code and follow the rules of React.
- **Without the compiler:** use them only where you have **measured** a problem.
- **You must be able to read them,** because they are in many existing projects.

## What helps most of the time

In this order:

1. Make pictures smaller and load them late (`loading="lazy"`).
2. Send less JavaScript: load whole pages with `lazy`, and throw out packages that you do not need.
3. Move state down.
4. Draw less.
5. Only then: remember.

## Test the finished app

While you develop, React is much slower, because it checks a lot and runs some things twice. Before you worry, measure the finished version:

```bash
npm run build
npm run preview
```

And test on a normal phone, and not only on your fast laptop.

## Common mistakes

- **`useMemo` everywhere,** "to be safe". It makes the code hard to read, and often it brings nothing.
- **Repairing without measuring.**
- **Being afraid of every render.** Rendering is normal.
- **All state in `App`.** Then everything runs again each time.

## Check yourself

1. Typing in a field is slow. What do you do first?
2. What does React do when the state in a component changes?
3. What is the simplest way to avoid unnecessary work?
4. What does the React Compiler do for you?

## Answers

1. Measure with the Profiler.
2. It runs this component and everything below it again, and then changes on the page only what is different.
3. Put the state where it is needed, in a small component.
4. It adds the remembering by itself, so you hardly need `memo`, `useMemo` and `useCallback`.
