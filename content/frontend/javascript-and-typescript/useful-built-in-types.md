---
title: Useful built-in types
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You have a type `Coffee`. Now you need nearly the same again: once without the `id`, once with all fields optional, once only with two of the fields. You do not have to write it all again. TypeScript has ready-made tools for this. They are called **utility types**.

## Think of a photocopier

You put a form into the copier. You can copy only one page of it, cover a line, or stamp "voluntary" on it. The original stays as it is. Utility types make such changed copies of a type.

## Our original

```ts
type Coffee = {
  id: number;
  name: string;
  price: number;
  note?: string;
};

const latte: Coffee = { id: 1, name: "Latte", price: 3.5 };
console.log(latte.name);
```

```text
Latte
```

## `Partial`: everything may be missing

To **change** a coffee, somebody sends only the new values:

```ts
type Coffee = { id: number; name: string; price: number };

function change(coffee: Coffee, changes: Partial<Coffee>): Coffee {
  return { ...coffee, ...changes };
}

const latte = { id: 1, name: "Latte", price: 3.5 };
console.log(change(latte, { price: 4 }));
```

```text
{ id: 1, name: 'Latte', price: 4 }
```

`Partial<Coffee>` is a copy of `Coffee` in which every field has a question mark. But typing mistakes are still found:

```ts
type Coffee = { id: number; name: string; price: number };

const changes: Partial<Coffee> = { prise: 4 }; // error
```

```text
Object literal may only specify known properties, but 'prise' does not exist in type 'Partial<Coffee>'. Did you mean to write 'price'?
```

## `Omit`: everything except...

A new coffee has no `id` yet. The program gives it one:

```ts
type Coffee = { id: number; name: string; price: number };
type NewCoffee = Omit<Coffee, "id">;

let nextId = 1;

function add(coffee: NewCoffee): Coffee {
  return { id: nextId++, ...coffee };
}

console.log(add({ name: "Tea", price: 2 }));
```

```text
{ id: 1, name: 'Tea', price: 2 }
```

## `Pick`: only these

For a short menu, you need only two fields:

```ts
type Coffee = { id: number; name: string; price: number; note?: string };
type MenuLine = Pick<Coffee, "name" | "price">;

const line: MenuLine = { name: "Latte", price: 3.5 };
console.log(`${line.name} ${line.price}`);
```

```text
Latte 3.5
```

`Pick` and `Omit` are opposites. Take the one for which you have to write less.

## `Record`: an object as a table

If you want to look something up by a name:

```ts
type Size = "small" | "medium" | "large";

const prices: Record<Size, number> = {
  small: 2,
  medium: 3,
  large: 4,
};

console.log(prices.medium);
```

```text
3
```

`Record<Size, number>` means: "for **every** size there is a number". If you forget one, TypeScript tells you:

```ts
type Size = "small" | "medium" | "large";

const prices: Record<Size, number> = { small: 2, large: 4 }; // error
```

```text
Property 'medium' is missing in type '{ small: number; large: number; }' but required in type 'Record<Size, number>'.
```

This is very useful. If a new size is added next year, TypeScript shows you every table that is not complete.

If the names are not known, write `Record<string, number>`.

## `Readonly`: nobody may change it

```ts
type Settings = { currency: string; tax: number };

const settings: Readonly<Settings> = { currency: "EUR", tax: 0.19 };
settings.tax = 0.07; // error
```

```text
Cannot assign to 'tax' because it is a read-only property.
```

## Types from values: `typeof`

Sometimes the object is there first, and you want the type from it:

```ts
const settings = { currency: "EUR", tax: 0.19 };
type Settings = typeof settings;

const other: Settings = { currency: "USD", tax: 0.08 };
console.log(other.currency);
```

```text
USD
```

Careful: there are two different `typeof`. In normal code, `typeof 3` gives the text `"number"`. After `type X =`, it gives you a TypeScript type.

A pattern that you will see often is a list from which a type is made:

```ts
const sizes = ["small", "medium", "large"] as const;
type Size = (typeof sizes)[number];

const mine: Size = "medium";
console.log(sizes.includes(mine), sizes.length);
```

```text
true 3
```

`as const` says: "these are exactly these three words, and nothing will change". Then you have the words only **once**: as a list for the page, and as a type for the check.

## `satisfies`: check, but do not forget

```ts
type Coffee = { name: string; price: number };

const menu = {
  latte: { name: "Latte", price: 3.5 },
  tea: { name: "Tea", price: 2 },
} satisfies Record<string, Coffee>;

console.log(menu.latte.price);
```

```text
3.5
```

With `: Record<string, Coffee>`, TypeScript would forget **which** drinks there are. `satisfies` checks that every entry is a correct `Coffee`, and it still remembers `latte` and `tea`. So it finds `menu.late`.

## Overview

| I want | Use |
| --- | --- |
| All fields optional | `Partial<T>` |
| All fields required | `Required<T>` |
| Only some fields | `Pick<T, "a" \| "b">` |
| All except some | `Omit<T, "a">` |
| A table: name to value | `Record<K, V>` |
| Do not change | `Readonly<T>` |
| What a function gives back | `ReturnType<typeof f>` |
| What comes out of a promise | `Awaited<T>` |

## Common mistakes

- **Writing nearly the same type again.** Then you have to change both. Make one from the other.
- **`Partial` to get rid of an error.** Then you have to check every field for `undefined`.
- **Long chains** such as `Partial<Pick<Omit<...>>>`. Nobody can read that. Give the steps names, or simply write a new type.

## Check yourself

1. You have `User` with `id`, `name` and `email`. Make a type for a new user without an `id`.
2. Which type fits for a function that may change only some of the fields?
3. What does `Record<"sat" | "sun", string>` describe?
4. What is the advantage of `as const` with a list of words?

## Answers

1. `type NewUser = Omit<User, "id">;`
2. `Partial<User>`.
3. An object that must have exactly the fields `sat` and `sun`, each with a text.
4. You write the words only once. The list can be shown on the page, and the type is made from it.
