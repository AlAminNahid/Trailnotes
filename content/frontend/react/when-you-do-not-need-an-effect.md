---
title: When you do not need an effect
reviewed: 2026-12-30
reviewEveryMonths: 12
---

`useEffect` is the tool that beginners use **too often**. Many effects make the code slower and harder to understand, and they bring mistakes. In this note, you will learn when to leave it out.

## Think of a messenger

You sit next to your friend. Would you write a letter, take it to the post office, and wait until it arrives? No, you simply say it. An effect is the post office: right for people **outside** the room, and silly for those who are inside.

## The question that helps

> **Am I connecting to something outside of React?**

- Yes: the browser, a server, a timer, a foreign library. Then an effect is right.
- No, I only want to change **my own data** because other data of mine has changed. Then you need **no** effect.

## Case 1: calculating something

**Too complicated:**

```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [cups, setCups] = useState(1);
  const [total, setTotal] = useState(3.5);

  useEffect(() => {
    setTotal(cups * 3.5);
  }, [cups]);

  return <button onClick={() => setCups(cups + 1)}>{total} €</button>;
}
```

React first shows the page with the **old** total, then the effect runs, and then everything is drawn a second time.

**Better:**

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(1);
  const total = cups * 3.5;

  return <button onClick={() => setCups(cups + 1)}>{total} €</button>;
}
```

Shorter, faster and never wrong. Do the same with filtering and sorting.

## Case 2: reacting to a click

**Too complicated:** the click sets a state, and an effect waits for this state to send something.

```tsx
import { useEffect, useState } from "react";

export default function App() {
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    if (ordered) console.log("Send the order");
  }, [ordered]);

  return <button onClick={() => setOrdered(true)}>Order</button>;
}
```

**Better:** do it right there where it happens.

```tsx
export default function App() {
  function order() {
    console.log("Send the order");
  }

  return <button onClick={order}>Order</button>;
}
```

The rule: **something happens because the person did something? Then it belongs into the event function.** Something happens because the component is **visible**? Then it can be an effect.

## Case 3: starting again with a new guest

**Too complicated:** an effect that empties the field when the guest changes.

**Better:** a `key`, as in *Sharing state*:

```tsx
import { useState } from "react";

function Note() {
  const [text, setText] = useState("");
  return <input aria-label="Note" value={text} onChange={(event) => setText(event.target.value)} />;
}

export default function App() {
  const [guestId, setGuestId] = useState(1);
  return (
    <>
      <button onClick={() => setGuestId(guestId + 1)}>Next guest</button>
      <Note key={guestId} />
    </>
  );
}
```

## Case 4: telling the parent

**Too complicated:** the child changes its state, and an effect tells the parent afterwards.

**Better:** tell the parent in the same event function. Or even better: the state lives in the parent from the beginning.

```tsx
import { useState } from "react";

function Switch({ isOn, onChange }: { isOn: boolean; onChange: (value: boolean) => void }) {
  return (
    <button role="switch" aria-checked={isOn} onClick={() => onChange(!isOn)}>
      {isOn ? "On" : "Off"}
    </button>
  );
}

export default function App() {
  const [isOn, setIsOn] = useState(false);
  return <Switch isOn={isOn} onChange={setIsOn} />;
}
```

## Case 5: loading a start value

You want to read the cart from `localStorage`. You need no effect for this, because `useState` also takes a **function** that runs only the first time:

```tsx
import { useState } from "react";

export default function App() {
  const [name, setName] = useState(() => localStorage.getItem("name") ?? "");

  function save(value: string) {
    setName(value);
    localStorage.setItem("name", value);
  }

  return <input aria-label="Name" value={name} onChange={(event) => save(event.target.value)} />;
}
```

Reading happens once at the beginning, and saving happens in the event.

## A small decision table

| You want | Use |
| --- | --- |
| Calculate from props or state | A normal `const` |
| Do something at a click | The event function |
| Forget everything for a new element | `key` |
| A start value that takes work | `useState(() => ...)` |
| A timer, a listener, a foreign library | **`useEffect`** |
| Load data | An effect, or better a library (next notes) |

## "I have a chain of effects"

If effect A sets a state, and this starts effect B, and this starts effect C, then nobody can follow it any more. Take a step back: what is the **first** event? Put everything there, and calculate the rest.

## Common mistakes

- **An effect for every `setState`.** Ask the question: is something outside of React involved?
- **Sending something in an effect that belongs to a click.** With `StrictMode`, it goes out twice, and that is a warning for you.
- **Being proud of a clever effect.** The best effect is often the one that you do not write.

## Check yourself

1. Which question do you ask before you write an effect?
2. You have a list and a search word. Where do you filter?
3. A purchase should be sent when somebody clicks "Buy". Effect or event function?
4. How do you read a start value from `localStorage` without an effect?

## Answers

1. Am I connecting to something outside of React?
2. Directly in the component, with a normal `const`.
3. Event function, because it happens due to the click.
4. With a function in `useState`: `useState(() => localStorage.getItem("name") ?? "")`.
