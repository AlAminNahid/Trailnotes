---
title: Sharing state between components
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Two components need the same information: the list shows the drinks, and the cart at the top shows how many were chosen. Where does the state belong? Into the **parent** that they have in common.

## Think of a family calendar

Mum and Dad each have their own calendar. Soon there are two different dates for the same dinner. The solution: **one** calendar on the kitchen wall. Everybody can look at it, and everybody can write something in it.

In React, the kitchen wall is the nearest common parent.

## The problem

```tsx
import { useState } from "react";

function Drinks() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Add a latte</button>;
}

function CartInfo() {
  return <p>In the cart: ?</p>;
}

export default function App() {
  return (
    <>
      <CartInfo />
      <Drinks />
    </>
  );
}
```

The number lives in `Drinks`. `CartInfo` cannot reach it, because the memory of a component is private.

## The solution: lift it up

```tsx
import { useState } from "react";

function Drinks({ onAdd }: { onAdd: () => void }) {
  return <button onClick={onAdd}>Add a latte</button>;
}

function CartInfo({ count }: { count: number }) {
  return <p>In the cart: {count}</p>;
}

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <CartInfo count={count} />
      <Drinks onAdd={() => setCount(count + 1)} />
    </>
  );
}
```

Three steps, always the same ones:

1. **Take** the state out of the child.
2. **Put** it into the common parent.
3. **Pass** the value down as a prop, and a function to change it too.

This is called **lifting state up**. And you see the pattern again: **data goes down, events go up.**

```text
                 App  (count)
                /            \
     count  ↓                 ↑  onAdd
        CartInfo            Drinks
```

## Example: only one is open

In a list of questions, only **one** answer should be open. If each question decided for itself, all of them could be open. So the parent decides:

```tsx
import { useState } from "react";

const questions = [
  { id: "milk", question: "Do you have oat milk?", answer: "Yes, at no extra cost." },
  { id: "dogs", question: "May I bring my dog?", answer: "Of course!" },
];

type QuestionProps = {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
};

function Question({ question, answer, isOpen, onToggle }: QuestionProps) {
  return (
    <section>
      <h2>
        <button aria-expanded={isOpen} onClick={onToggle}>{question}</button>
      </h2>
      {isOpen && <p>{answer}</p>}
    </section>
  );
}

export default function App() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      {questions.map((item) => (
        <Question
          key={item.id}
          question={item.question}
          answer={item.answer}
          isOpen={openId === item.id}
          onToggle={() => setOpenId(openId === item.id ? null : item.id)}
        />
      ))}
    </>
  );
}
```

Look at the state: there is only **one** `openId`. So it is **impossible** for two to be open. Good state makes wrong situations impossible.

`Question` itself has no memory. It does what its parent says. Such components are easy to understand and to test.

## Where does the state belong?

Ask these questions, in this order:

1. **Who needs it?** Find all components that show it or change it.
2. **Who is their nearest common parent?** The state belongs there.
3. **Not higher than necessary.** If only one component needs it, leave it there.

If everything is in `App`, then `App` becomes huge, and every small change runs through the whole app.

## Two places with the same truth

A typical mistake is to copy a prop into the state:

```tsx
import { useState } from "react";

function Price({ cents }: { cents: number }) {
  const [price] = useState(cents); // wrong: only the first value counts
  return <p>{(price / 100).toFixed(2)}</p>;
}

export default function App() {
  const [cents, setCents] = useState(350);
  return (
    <>
      <button onClick={() => setCents(400)}>Raise the price</button>
      <Price cents={cents} />
    </>
  );
}
```

You click, and the price stays at 3.50. `useState(cents)` looks at the start value only **the first time**. Use the prop directly, and there is no copy that could become out of date.

The rule is called **"a single source of truth"**: each piece of information lives in **exactly one** place.

## Starting again with a `key`

Sometimes a component should forget everything, for example the text field when you choose another guest. Give it a `key`:

```tsx
import { useState } from "react";

function Note({ guest }: { guest: string }) {
  const [text, setText] = useState("");
  return (
    <>
      <label htmlFor="note">Note about {guest}</label>
      <input id="note" value={text} onChange={(event) => setText(event.target.value)} />
    </>
  );
}

export default function App() {
  const [guest, setGuest] = useState("Ali");
  return (
    <>
      <button onClick={() => setGuest(guest === "Ali" ? "Sara" : "Ali")}>Other guest</button>
      <Note key={guest} guest={guest} />
    </>
  );
}
```

With a new `key`, React thinks: "This is somebody else." It throws the old component away and starts with an empty one. Without the `key`, the note about Ali would suddenly belong to Sara.

## What if it goes through many levels?

If you pass a prop down through five components and three of them do not need it, it becomes tiring. For this there is **context**, which you will learn later. But first try whether `children` helps. Often you can avoid the long way.

## Common mistakes

- **The same information in two states.** They will differ one day.
- **A prop as the start value of a state,** and then being surprised that nothing changes.
- **All state in `App`.** Leave it where it is needed.
- **The child changes something that belongs to the parent.** Give it a function such as `onChange`.

## Check yourself

1. Two components need the same number. Where does the state belong?
2. How can a child change the state of its parent?
3. Why is one `openId` better than an `isOpen` in every question?
4. How do you make a component forget everything?

## Answers

1. Into their nearest common parent.
2. The parent passes down a function, and the child calls it.
3. With one `openId`, only one question can ever be open. Wrong situations are impossible.
4. Give it another `key`.
