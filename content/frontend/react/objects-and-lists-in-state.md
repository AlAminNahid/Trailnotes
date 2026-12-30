---
title: Objects and lists in state
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A number in the state is simple. But a cart is a **list**, and a guest is an **object**. For both, there is one new rule. If you know it, you will save yourself hours of searching.

## Think of a letter that was sent

You have sent a letter and notice a mistake. You cannot change it any more. You write a **new** letter with the correction. This is how you treat objects and lists in the state: never change them, always make a new one.

## Why?

```tsx
import { useState } from "react";

export default function App() {
  const [cart, setCart] = useState<string[]>([]);

  function add() {
    cart.push("Latte"); // wrong!
    setCart(cart);
  }

  return <button onClick={add}>In the cart: {cart.length}</button>;
}
```

You click, and nothing happens. Why? React compares the old and the new value. But `cart` is still **the same list**. For React, it looks like this: "Same train as before, so nothing has changed." It does not look into the coaches.

With a **new** list, it works:

```tsx
import { useState } from "react";

export default function App() {
  const [cart, setCart] = useState<string[]>([]);

  function add() {
    setCart([...cart, "Latte"]);
  }

  return <button onClick={add}>In the cart: {cart.length}</button>;
}
```

`[...cart, "Latte"]` means: "a new list with everything from before, and a latte at the end".

## The three patterns for lists

You already know them from the to-do project. You will use them every day:

| I want | Write |
| --- | --- |
| **Add** | `[...list, newItem]` |
| **Remove** | `list.filter((item) => item.id !== id)` |
| **Change one** | `list.map((item) => item.id === id ? { ...item, count: 5 } : item)` |

All three in one small app:

```tsx
import { useState } from "react";

type Item = { id: string; name: string; count: number };

export default function App() {
  const [items, setItems] = useState<Item[]>([{ id: "a", name: "Latte", count: 1 }]);

  function add() {
    setItems([...items, { id: crypto.randomUUID(), name: "Tea", count: 1 }]);
  }

  function remove(id: string) {
    setItems(items.filter((item) => item.id !== id));
  }

  function oneMore(id: string) {
    setItems(items.map((item) => (item.id === id ? { ...item, count: item.count + 1 } : item)));
  }

  return (
    <>
      <button onClick={add}>Add a tea</button>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.count} x {item.name} <button onClick={() => oneMore(item.id)}>One more</button>{" "}
            <button onClick={() => remove(item.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </>
  );
}
```

Read the line with `map` aloud: "Go through all items. **If** it is the one I mean, take a copy of it with a new number. **Otherwise**, leave it as it is."

(`{" "}` is a space. JSX removes spaces at the end of a line.)

### What may you not use?

These change the list itself: `push`, `pop`, `splice`, `sort`, `reverse`, and `list[0] = ...`.

These make a new list: `[...]`, `filter`, `map`, `slice`, `concat`, `toSorted`, `toReversed`.

## Objects

It is the same. Copy with three dots, and then write what is new:

```tsx
import { useState } from "react";

export default function App() {
  const [guest, setGuest] = useState({ name: "Ali", table: 4 });

  return (
    <button onClick={() => setGuest({ ...guest, table: 5 })}>
      {guest.name} sits at table {guest.table}
    </button>
  );
}
```

**The order matters.** `{ ...guest, table: 5 }` is right. `{ table: 5, ...guest }` would bring the old table back.

And do not forget the dots! `setGuest({ table: 5 })` would throw away the name. TypeScript warns you about this, because the name would be missing.

## An object in an object

The dots copy only one level. So you have to copy **every level** on the way:

```tsx
import { useState } from "react";

export default function App() {
  const [order, setOrder] = useState({
    drink: "Latte",
    address: { street: "Main Road 1", city: "Dhaka" },
  });

  function move() {
    setOrder({
      ...order,
      address: { ...order.address, city: "Berlin" },
    });
  }

  return <button onClick={move}>{order.drink} to {order.address.city}</button>;
}
```

This becomes hard to read quickly. There are two ways out:

- **Keep the state flat.** Often you do not need so many levels.
- **Use Immer.** This small library lets you write as if you changed the object directly, and it makes the copy for you.

## Store the id, not the object

You want to remember which drink was chosen. It is tempting to store the whole drink:

```tsx
import { useState } from "react";

const drinks = [
  { id: "latte", name: "Latte" },
  { id: "tea", name: "Tea" },
];

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = drinks.find((drink) => drink.id === selectedId);

  return (
    <>
      {drinks.map((drink) => (
        <button key={drink.id} onClick={() => setSelectedId(drink.id)}>{drink.name}</button>
      ))}
      <p>{selected ? `You chose ${selected.name}` : "Please choose"}</p>
    </>
  );
}
```

Here only the **id** is in the state, and the drink is looked up. If the name of the drink changes, you still see the right one. With a stored copy, you would see the old name.

## Common mistakes

- **`push` or `sort` on the state.**
- **Forgetting the dots** when you change an object.
- **`item.count++` inside `map`.** This changes the old object. Write `{ ...item, count: item.count + 1 }`.
- **The same thing twice in the state,** once in the list and once as "selected".

## Check yourself

1. Why does nothing happen after `cart.push("Tea"); setCart(cart);`?
2. How do you remove the element with the id 7?
3. How do you change only the price of an object `coffee`?
4. What is better in the state: the chosen drink or its id?

## Answers

1. It is still the same list. React thinks that nothing has changed.
2. `setItems(items.filter((item) => item.id !== 7))`.
3. `setCoffee({ ...coffee, price: 4 })`.
4. The id. Then the data exists only once, and nothing can become out of date.
