---
title: Handling events
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Your pages can show something now. Next, they should **react**: to a click, to typing, to a sent form. In React, you write directly on the element what should happen.

## Think of a doorbell with a note

On the door hangs a note: "If somebody rings, call Mina." The note does not call Mina now. It only says **who** should be called when it happens. `onClick={callMina}` is such a note.

## The first click

```tsx
export default function App() {
  function handleClick() {
    alert("Your coffee is on its way!");
  }

  return <button onClick={handleClick}>Order</button>;
}
```

- The function stands **inside** the component, so it can read the props and all the variables there.
- `onClick={handleClick}` hangs up the note.
- Such functions are usually called `handle...`: `handleClick`, `handleSubmit`.

For something short, write the function directly:

```tsx
export default function App() {
  return <button onClick={() => alert("Hello!")}>Say hello</button>;
}
```

## The most common mistake

```tsx
export default function App() {
  function handleClick() {
    console.log("Clicked");
  }

  return (
    <>
      <button onClick={handleClick}>Right</button>
      <button onClick={() => handleClick()}>Also right</button>
    </>
  );
}
```

And **wrong** would be `onClick={handleClick()}`. With the brackets, you call the function **at once**, while the page is being built, and not at the click.

TypeScript finds this mistake:

```tsx
function handleClick() {
  console.log("Clicked");
}

const button = <button onClick={handleClick()}>Wrong</button>; // error
```

```text
Type 'void' is not assignable to type 'MouseEventHandler<HTMLButtonElement> | undefined'.
```

In words: "You gave me nothing, but I need a function."

## Passing something along

You have a list with many buttons. Which one was clicked? Use a small arrow function:

```tsx
const drinks = ["Espresso", "Latte", "Tea"];

export default function App() {
  function order(drink: string) {
    alert(`One ${drink}, please!`);
  }

  return (
    <ul>
      {drinks.map((drink) => (
        <li key={drink}>
          {drink} <button onClick={() => order(drink)}>Order</button>
        </li>
      ))}
    </ul>
  );
}
```

`() => order(drink)` means: "At the click, call `order` with **this** drink." Each button has its own drink in its backpack. (Do you remember closures?)

## The most important events

| Event | When? |
| --- | --- |
| `onClick` | A click, or Enter on a button |
| `onChange` | The content of a field changes, with every letter |
| `onSubmit` | A form is sent |
| `onKeyDown` | A key is pressed |
| `onFocus`, `onBlur` | A field gets the focus or loses it |

In React, `onChange` reacts to **every letter**. In normal HTML, this event is called `input`.

## The event object

React gives your function an object with details:

```tsx
export default function App() {
  return (
    <input
      aria-label="Your name"
      onChange={(event) => console.log(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") console.log("Finished!");
      }}
    />
  );
}
```

If you write the function directly on the element, TypeScript knows the type of `event` by itself. If you write it separately, you need the type:

```tsx
import type { ChangeEvent, SubmitEvent } from "react";

export default function App() {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    console.log(event.target.value);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log("Sent");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input aria-label="Your name" onChange={handleChange} />
      <button>Send</button>
    </form>
  );
}
```

A tip: if you do not know the type, first write the function directly on the element and point at `event`. Your editor shows you the type.

(In older code, you will see `FormEvent` for forms. This name is out of date. Today it is `SubmitEvent`.)

## Your own events

Your components can also have such notes. By habit, the name begins with `on`:

```tsx
type CoffeeProps = {
  name: string;
  onOrder: () => void;
};

function Coffee({ name, onOrder }: CoffeeProps) {
  return (
    <li>
      {name} <button onClick={onOrder}>Order</button>
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Coffee name="Latte" onOrder={() => alert("Latte ordered")} />
      <Coffee name="Tea" onOrder={() => alert("Tea ordered")} />
    </ul>
  );
}
```

`Coffee` does not know **what** happens with an order. It only reports: "Somebody has ordered." The parent decides. So you can use `Coffee` everywhere.

Remember this pattern: **data goes down as props, and events go up as functions.**

## An event climbs up

If you click a button inside a card, the card also gets the click. If you do not want that, stop it with `event.stopPropagation()`. But it is better not to build things that way at all: a button inside something clickable is confusing for people with a keyboard too.

And: use a real `<button>` for clicks, and not a `<div onClick>`. A `<div>` does not work with the keyboard.

## Common mistakes

- **`onClick={save()}`** with brackets.
- **`onclick`** with a small c. In React, it is `onClick`.
- **Forgetting `event.preventDefault()`** in a form. The page reloads.
- **`<div onClick>`** and not a button.

## Check yourself

1. What is wrong with `onClick={buy()}`?
2. How do you pass the id of a product to your function?
3. Why does a component have a prop such as `onDelete`, and does not delete by itself?
4. How do you find out the type of `event`?

## Answers

1. The function runs at once, and not at the click. Write `onClick={buy}` or `onClick={() => buy()}`.
2. With an arrow function: `onClick={() => buy(product.id)}`.
3. The data belongs to the parent. The component only reports what happened, so it can be used in many places.
4. Write the function directly on the element, and point at `event` in the editor.
