---
title: Conditions and lists
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Not every page always looks the same. Sometimes you want to show something only **if** something is true. And nearly always, you want to show a **list**. In React, you use normal JavaScript for both.

## Think of a waiter with a menu

The waiter looks at the list of the kitchen and reads it out: "We have espresso, latte and tea." For every drink on the list, one sentence. If a drink is sold out, the waiter adds: "Unfortunately sold out." You will do the same now.

## Show something only if...

### With `&&`: this or nothing

```tsx
function Coffee({ name, isNew }: { name: string; isNew: boolean }) {
  return (
    <li>
      {name} {isNew && <strong>New!</strong>}
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Coffee name="Latte" isNew={false} />
      <Coffee name="Pumpkin latte" isNew={true} />
    </ul>
  );
}
```

Read `&&` as "**then show**": "If it is new, then show this."

**A small trap:** if the left side is the number `0`, React shows the 0!

```tsx
export default function App() {
  const messages = 0;
  return (
    <>
      <p>Wrong: {messages && <span>You have mail</span>}</p>
      <p>Right: {messages > 0 && <span>You have mail</span>}</p>
    </>
  );
}
```

The first line shows "Wrong: 0". So put a real question on the left side, such as `messages > 0`.

### With `? :`: this or that

```tsx
function Status({ isOpen }: { isOpen: boolean }) {
  return <p>{isOpen ? "We are open" : "We are closed"}</p>;
}

export default function App() {
  return <Status isOpen={true} />;
}
```

### With `if`: leave early

If the whole component looks different, use a normal `if` **before** the `return`:

```tsx
function Cart({ items }: { items: string[] }) {
  if (items.length === 0) {
    return <p>Your cart is empty.</p>;
  }

  return <p>You have {items.length} things in your cart.</p>;
}

export default function App() {
  return (
    <>
      <Cart items={[]} />
      <Cart items={["Latte", "Cookie"]} />
    </>
  );
}
```

This is often the easiest to read. If a component should show nothing at all, give back `null`.

## Lists with `map`

You know `map`: it makes something new from every element. Here it makes **JSX** from **data**:

```tsx
type Drink = { id: number; name: string; price: number };

const drinks: Drink[] = [
  { id: 1, name: "Espresso", price: 2 },
  { id: 2, name: "Latte", price: 3.5 },
  { id: 3, name: "Tea", price: 2.5 },
];

export default function App() {
  return (
    <ul>
      {drinks.map((drink) => (
        <li key={drink.id}>
          {drink.name}: {drink.price.toFixed(2)} €
        </li>
      ))}
    </ul>
  );
}
```

If a fourth drink comes tomorrow, you change only the data.

Look at the brackets: after `=>` there is a **round** one `(`. It means "give this back". With a curly one `{`, you would need `return`.

## What is the `key`?

Every element in a list needs a `key`. Otherwise, React warns you in the Console:

> Each child in a list should have a unique "key" prop.

Why? Imagine a class of children without name badges. One child leaves, and you look again. Who is missing? You can only guess. With names, you know at once.

React has the same problem. If the list changes, it compares old and new. The `key` is the **name badge**, so React knows which element is which.

Rules for a good `key`:

- **Unique** in this list.
- **Always the same** for the same thing. Take the `id` from your data.
- **Not the position** in the list (`index`), if the list can change. If you delete the first element, all the others get a new number, and React mixes them up. Text in form fields then suddenly stands in the wrong line.
- **Not `Math.random()`.** Then everything is new every time.

If your component is in the list, the `key` belongs to the component: `<Coffee key={drink.id} name={drink.name} />`. The component itself cannot read the `key`.

## Prepare first, then show

Filter and sort your data **above** the `return`. Then your JSX stays easy to read:

```tsx
const drinks = [
  { id: 1, name: "Latte", price: 3.5, inStock: true },
  { id: 2, name: "Mocha", price: 4, inStock: false },
  { id: 3, name: "Espresso", price: 2, inStock: true },
];

export default function App() {
  const visible = drinks
    .filter((drink) => drink.inStock)
    .toSorted((a, b) => a.price - b.price);

  if (visible.length === 0) return <p>Everything is sold out.</p>;

  return (
    <ul>
      {visible.map((drink) => (
        <li key={drink.id}>{drink.name}</li>
      ))}
    </ul>
  );
}
```

And always think of the **empty list**. What does the visitor see then?

## Common mistakes

- **No `key`,** or the position as a `key` in a list that changes.
- **`list.length && ...`** shows a 0. Write `list.length > 0 && ...`.
- **Curly brackets without `return`** in `map`. The list is then empty, without any error.
- **`sort` on your data.** It changes the original. Use `toSorted`.

## Check yourself

1. When do you use `&&`, and when `? :`?
2. What is the `key` good for?
3. Why is the position a bad `key`?
4. What does a component give back if it should show nothing?

## Answers

1. `&&` for "this or nothing", and `? :` for "this or that".
2. React recognises each element by it when the list changes.
3. If something is added or deleted, the positions move, and React mixes up the elements.
4. `null`.
