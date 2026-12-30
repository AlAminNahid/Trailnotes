---
title: Forms in React
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A form asks people for something: a name, a size, a wish. In React, there are two ways to get to the content. Both are good, and you will learn when to take which.

## Think of a waiter

- **Way 1:** The waiter stands next to you and writes down **every word** while you speak. They can say at once: "We do not have that."
- **Way 2:** You fill in a **card** in peace, and the waiter collects it at the end.

The first way is called **controlled**, and the second **uncontrolled**.

## Way 1: controlled, every letter

The content of the field lives in the state:

```tsx
import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");

  return (
    <>
      <label htmlFor="name">Your name</label>
      <input id="name" value={name} onChange={(event) => setName(event.target.value)} />
      <p>{name.trim() === "" ? "Who are you?" : `Hello, ${name}!`}</p>
    </>
  );
}
```

It goes round in a circle:

1. You type a letter.
2. `onChange` puts the new text into the state.
3. React runs the component again.
4. The field shows the `value` from the state.

`value` **and** `onChange` always belong together. If you write only `value`, nobody can type anything into the field, and React warns you.

You need this way if something should happen **while** somebody types: a search, a counter for letters, a button that is only active when everything is filled in.

## Way 2: uncontrolled, only at the end

Often you need the content only when the form is sent. Then you need no state at all:

```tsx
import { useState } from "react";
import type { SubmitEvent } from "react";

export default function App() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const drink = String(data.get("drink") ?? "");
    const cups = Number(data.get("cups"));

    setMessage(`Thank you! ${cups} x ${drink}`);
    form.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="drink">Drink</label>
      <input id="drink" name="drink" required />

      <label htmlFor="cups">Cups</label>
      <input id="cups" name="cups" type="number" min={1} defaultValue={1} required />

      <button>Order</button>
      <p role="status">{message}</p>
    </form>
  );
}
```

You know this from the note *Events and forms*. The fields need a `name`. For the first value, you write **`defaultValue`** and not `value`.

## Which way should I take?

| Question | Way |
| --- | --- |
| Do you need the content only when it is sent? | Uncontrolled |
| Should something react while people type? | Controlled |
| A long form with many fields? | Uncontrolled, or a library |

For big forms with many rules, there is **React Hook Form**. And React itself has special tools for sending forms, which you will meet in *Forms with actions*.

## Other fields

```tsx
import { useState } from "react";

const sizes = ["small", "medium", "large"] as const;
type Size = (typeof sizes)[number];

export default function App() {
  const [size, setSize] = useState<Size>("medium");
  const [withMilk, setWithMilk] = useState(false);
  const [note, setNote] = useState("");

  return (
    <form onSubmit={(event) => event.preventDefault()}>
      <fieldset>
        <legend>Size</legend>
        {sizes.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name="size"
              value={option}
              checked={size === option}
              onChange={() => setSize(option)}
            />
            {option}
          </label>
        ))}
      </fieldset>

      <label>
        <input type="checkbox" checked={withMilk} onChange={(event) => setWithMilk(event.target.checked)} />
        With milk
      </label>

      <label htmlFor="note">Note</label>
      <textarea id="note" value={note} onChange={(event) => setNote(event.target.value)} />

      <p>
        A {size} coffee {withMilk ? "with" : "without"} milk
      </p>
    </form>
  );
}
```

- **Checkbox and radio button** use `checked` and not `value`. For a checkbox, you read `event.target.checked`.
- **`<textarea>`** and **`<select>`** use `value`, like a normal field.

## Several fields in one object

With five fields, five states are a lot. Put them into one object:

```tsx
import { useState } from "react";

export default function App() {
  const [guest, setGuest] = useState({ name: "", phone: "" });

  return (
    <>
      <label htmlFor="name">Name</label>
      <input id="name" value={guest.name} onChange={(event) => setGuest({ ...guest, name: event.target.value })} />

      <label htmlFor="phone">Phone</label>
      <input id="phone" type="tel" value={guest.phone} onChange={(event) => setGuest({ ...guest, phone: event.target.value })} />

      <p>{guest.name} {guest.phone}</p>
    </>
  );
}
```

Do not forget `...guest`. Otherwise, the name disappears when somebody types the phone number.

## Showing errors

The error does not need a state of its own. It **follows** from the text:

```tsx
import { useState } from "react";

export default function App() {
  const [code, setCode] = useState("");
  const [wasLeft, setWasLeft] = useState(false);

  const error = /^\d{4}$/.test(code) ? null : "The code has four digits";
  const showError = wasLeft && error !== null;

  return (
    <>
      <label htmlFor="code">Voucher code</label>
      <input
        id="code"
        inputMode="numeric"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        onBlur={() => setWasLeft(true)}
        aria-invalid={showError}
        aria-describedby={showError ? "code-error" : undefined}
      />
      {showError && <p id="code-error">{error}</p>}
      <button disabled={error !== null}>Use it</button>
    </>
  );
}
```

`onBlur` means "the person has left the field". Only then do we show the error. Nobody likes to be told off after the first letter.

And as always: these checks are **friendly**, but they protect nothing. The backend must check everything again.

## Common mistakes

- **`value` without `onChange`.** The field is frozen.
- **Starting with `undefined`.** `useState()` and then a text makes React complain that the field changes from uncontrolled to controlled. Start with `""`.
- **Forgetting `event.preventDefault()`.**
- **Calculating with the text of a number field.** `event.target.value` is always a text. Use `Number(...)`.

## Check yourself

1. What does "controlled" mean?
2. You need the name only when the form is sent. Which way is simpler?
3. How do you read a checkbox?
4. Why does a field need `defaultValue` in an uncontrolled form, and not `value`?

## Answers

1. The content of the field is in the state, and the field always shows the state.
2. Uncontrolled, with `FormData`.
3. With `event.target.checked`.
4. `value` would hold the field at this text for ever. `defaultValue` is only the first value, and after that people can type.
