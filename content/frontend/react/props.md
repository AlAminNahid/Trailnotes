---
title: Props
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Three times the same latte is not much use. A component becomes useful when you can tell it **what** to show. For this there are **props** (short for *properties*).

## Think of a name badge

At a conference, everybody gets a badge. The badge always looks the same, but the **name** on it is different. The badge is the component, and the name is a prop.

A prop is for a component what a parameter is for a function.

## Giving and receiving

```tsx
type CoffeeProps = {
  name: string;
  price: number;
};

function Coffee({ name, price }: CoffeeProps) {
  return (
    <li>
      {name}: {price.toFixed(2)} €
    </li>
  );
}

export default function App() {
  return (
    <ul>
      <Coffee name="Espresso" price={2} />
      <Coffee name="Latte" price={3.5} />
    </ul>
  );
}
```

1. **The parent gives:** `<Coffee name="Latte" price={3.5} />`. It looks like HTML attributes.
2. **The child receives:** `{ name, price }`. All props arrive in **one object**, and we unpack it at once.
3. **The type** says which props there are.

Text may stand in quotation marks. Everything else needs curly brackets: `price={3.5}`, `isNew={true}`, `items={list}`.

## TypeScript protects your component

If you forget a prop, you see it at once:

```tsx
function Coffee({ name, price }: { name: string; price: number }) {
  return <li>{name}: {price}</li>;
}

const menu = <Coffee name="Latte" />; // error
```

```text
Property 'price' is missing in type '{ name: string; }' but required in type '{ name: string; price: number; }'.
```

And if you mix up text and number, too:

```tsx
function Coffee({ price }: { price: number }) {
  return <li>{price}</li>;
}

const menu = <Coffee price="3.5" />; // error
```

```text
Type 'string' is not assignable to type 'number'.
```

In JavaScript, you would see an empty place or `NaN` on the page and would have to search. This is why TypeScript is so popular with React: the props are the **contract** between two components.

## Optional props and default values

```tsx
type BadgeProps = {
  text: string;
  color?: "green" | "red";
};

function Badge({ text, color = "green" }: BadgeProps) {
  return <span className={color === "green" ? "text-green-700" : "text-red-700"}>{text}</span>;
}

export default function App() {
  return (
    <p>
      <Badge text="Open" /> <Badge text="Sold out" color="red" />
    </p>
  );
}
```

`color?` may be missing. Then it is `"green"`. With `"green" | "red"`, nobody can write `"gren"` by mistake.

For a prop that is `true`, there is a short form: `<Coffee isNew />` means `isNew={true}`.

## `children`: what stands between the tags

A box should be able to hold **anything**. What stands between the opening and the closing tag arrives as the special prop `children`:

```tsx
import type { ReactNode } from "react";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-gray-200 p-6">
      <h2 className="font-bold">{title}</h2>
      {children}
    </section>
  );
}

export default function App() {
  return (
    <Card title="Opening hours">
      <p>Every day from 8 to 18</p>
      <button>Show the map</button>
    </Card>
  );
}
```

The card does not know what is inside, and it does not have to. It is like a picture frame. `ReactNode` is the type for "everything that React can show".

## Passing on an object

If you have a whole object, you can pass it as one prop:

```tsx
type Drink = { id: number; name: string; price: number };

function DrinkLine({ drink }: { drink: Drink }) {
  return <li>{drink.name}: {drink.price}</li>;
}

export default function App() {
  const latte: Drink = { id: 1, name: "Latte", price: 3.5 };
  return (
    <ul>
      <DrinkLine drink={latte} />
    </ul>
  );
}
```

This is good if the component is really about a `Drink`. For a simple button, pass only what it needs, such as `text`.

## Props are only for reading

A child may read its props but **never change them**:

```tsx
function Coffee({ price }: { price: number }) {
  price = price * 2; // do not do this
  return <p>{price}</p>;
}
```

The data belongs to the parent. If you need another value, calculate a new one: `const double = price * 2`.

Data flows only in **one direction: from top to bottom**, like water. If something is wrong on the page, you only have to look upwards to find where it comes from. How a child can report something to its parent, you will learn in *Sharing state*.

## Common mistakes

- **Forgetting the curly brackets in the function.** `function Coffee(name)` gets the whole object. Write `function Coffee({ name })`.
- **A number in quotation marks.** `price="3.5"` is a text.
- **Changing props.**
- **Ten props for one component.** Perhaps it does too much. Can you split it, or use `children`?

## Check yourself

1. What are props for a component?
2. Write a component `Greeting` that gets a name and shows "Hello, ...!".
3. What is `children`?
4. May a component change its props?

## Answers

1. What parameters are for a function: values that are given from outside.
2. `function Greeting({ name }: { name: string }) { return <p>Hello, {name}!</p>; }`
3. Everything that stands between the opening and the closing tag of the component.
4. No. It may only read them. The data belongs to the parent.
