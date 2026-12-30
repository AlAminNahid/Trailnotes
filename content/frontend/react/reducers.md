---
title: 'Reducers: many changes in one place'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The cart can add, remove, change the number and become empty. Each of these has its own function with `setCart(...)`. In a bigger component, these lines are soon scattered everywhere. A **reducer** collects them in one place.

## Think of a bank counter

You do not go into the vault yourself and change your account. You fill in a slip: "Pay in, 50 euros." The bank clerk knows the rules, checks your slip and changes the account. Everybody uses the same clerk, so the rules are always followed.

- The **slip** is called an **action**.
- The **clerk** is the **reducer**.
- Handing over the slip is called **dispatch**.

## The reducer: one function with all the rules

```ts
type Item = { id: string; name: string; count: number };

type Action =
  | { type: "add"; id: string; name: string }
  | { type: "remove"; id: string }
  | { type: "clear" };

function cartReducer(items: Item[], action: Action): Item[] {
  switch (action.type) {
    case "add": {
      const exists = items.some((item) => item.id === action.id);
      if (!exists) return [...items, { id: action.id, name: action.name, count: 1 }];
      return items.map((item) => (item.id === action.id ? { ...item, count: item.count + 1 } : item));
    }
    case "remove":
      return items.filter((item) => item.id !== action.id);
    case "clear":
      return [];
  }
}
```

It gets two things: the state **as it is now** and the slip. It gives back the **new** state. That is all.

There are two rules for it:

- **Never change the old state.** Always give back a new one, as with `useState`.
- **Nothing else may happen.** It does not save, load or send anything.

There is not a word about React in this function. So you can test it easily.

## `useReducer`

```tsx
import { useReducer } from "react";

type Item = { id: string; name: string; count: number };

type Action =
  | { type: "add"; id: string; name: string }
  | { type: "remove"; id: string }
  | { type: "clear" };

function cartReducer(items: Item[], action: Action): Item[] {
  switch (action.type) {
    case "add": {
      const exists = items.some((item) => item.id === action.id);
      if (!exists) return [...items, { id: action.id, name: action.name, count: 1 }];
      return items.map((item) => (item.id === action.id ? { ...item, count: item.count + 1 } : item));
    }
    case "remove":
      return items.filter((item) => item.id !== action.id);
    case "clear":
      return [];
  }
}

export default function App() {
  const [items, dispatch] = useReducer(cartReducer, []);

  return (
    <>
      <button onClick={() => dispatch({ type: "add", id: "latte", name: "Latte" })}>Latte</button>
      <button onClick={() => dispatch({ type: "add", id: "tea", name: "Tea" })}>Tea</button>
      <button onClick={() => dispatch({ type: "clear" })}>Empty the cart</button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.count} x {item.name}{" "}
            <button onClick={() => dispatch({ type: "remove", id: item.id })}>Remove</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

`useReducer` gets the reducer and the first state. It gives you the state and the function `dispatch`.

Look at the component: it only says **what happened** ("add", "clear"). **How** the state changes stands in the reducer.

## TypeScript makes it safe

The type `Action` is a list of all slips that exist. If you make a typing mistake or forget something, you see it at once:

```tsx
type Action = { type: "add"; id: string } | { type: "clear" };

function dispatch(action: Action) {
  console.log(action.type);
}

dispatch({ type: "ad", id: "latte" }); // error
```

```text
Type '"ad"' is not assignable to type '"add" | "clear"'.
```

And if you add a new action and forget it in the `switch`, TypeScript complains that the function does not always give back a state.

## `useState` or `useReducer`?

| Take `useState` when... | Take `useReducer` when... |
| --- | --- |
| It is one simple value | Several values belong together |
| There are one or two kinds of change | There are many kinds of change |
| The change is one short line | The rules are difficult |

Start with `useState`. If you notice that you have five functions with long `setCart(...)`, change to a reducer.

## Good names for actions

Say what **happened**, and not what should be set:

- Good: `"order-paid"`, `"item-added"`
- Not so good: `"set-status"`, `"set-items"`

Then the list of actions reads like a diary of your app. This helps when you search for a mistake.

## Common mistakes

- **Changing the old state** with `push` or `item.count++`. With `StrictMode`, the reducer runs twice, and you would suddenly have two.
- **Loading or saving in the reducer.**
- **A reducer for one `boolean`.** `useState` is enough.
- **Reading the new state directly after `dispatch`.** As with `setState`, it is there only in the next run.

## Check yourself

1. What does a reducer get, and what does it give back?
2. What is an action?
3. May a reducer save something in `localStorage`?
4. You have one state for "menu open or closed". `useState` or `useReducer`?

## Answers

1. It gets the state as it is now and an action. It gives back the new state.
2. An object that says what happened, such as `{ type: "clear" }`.
3. No. It only calculates. Saving belongs into an event function or an effect.
4. `useState`.
