---
title: Generics
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Some functions work with **every** kind of thing: "give me the first one from the list" works with texts, numbers and coffees. How do you describe this with types? With **generics**. This note is only about TypeScript.

The word sounds difficult, but the idea is simple: **a type with a gap that is filled in later.**

## Think of a storage box with an empty label

You buy a box, and there is an empty label on it. At home you write "toys" on one and "tools" on another. It is the same kind of box, but from then on you know exactly what comes out of it.

## The problem

We want the first thing from a list. With `any`, it works for every list, but we lose all the help:

```ts
function first(list: any[]): any {
  return list[0];
}

const drink = first(["Latte", "Tea"]);
console.log(drink.toFixed);
```

```text
undefined
```

`drink` is a text, but TypeScript has forgotten that. It allows even `toFixed`, which is only for numbers.

We could write one function for texts, one for numbers and one for coffees. But they would all be the same.

## The solution: `<T>`

```ts
function first<T>(list: T[]): T | undefined {
  return list[0];
}

const drink = first(["Latte", "Tea"]);
const price = first([3.5, 2]);

console.log(drink?.toUpperCase(), price?.toFixed(2));
```

```text
LATTE 3.50
```

Read it slowly:

- **`<T>`**: "There is a gap here. I call it `T`."
- **`list: T[]`**: "Somebody gives me a list of `T`."
- **`T | undefined`**: "They get one `T` back, or nothing if the list is empty."

When you call it, TypeScript fills the gap by itself: you give it texts, so `T` is `string`. And now it knows what comes out:

```ts
function first<T>(list: T[]): T | undefined {
  return list[0];
}

const drink = first(["Latte", "Tea"]);
console.log(drink?.toFixed(2)); // error
```

```text
Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?
```

`T` is only a name, like a parameter. Many people use one capital letter. A real word such as `<Item>` works too.

## You already know generics

You have been using them for a long time:

| You wrote | The gap is filled with |
| --- | --- |
| `Array<string>` | A list of texts |
| `Promise<number>` | Later a number |
| `querySelector<HTMLInputElement>(...)` | A text field |
| `Record<string, number>` | Texts as names, numbers as values |

Everything in angle brackets says: "and it contains **this**".

## Your own type with a gap

The answers of a server often have the same envelope and different content:

```ts
type Answer<T> = {
  ok: boolean;
  data: T;
};

type Coffee = { name: string };

const one: Answer<Coffee> = { ok: true, data: { name: "Latte" } };
const many: Answer<Coffee[]> = { ok: true, data: [{ name: "Latte" }, { name: "Tea" }] };

console.log(one.data.name, many.data.length);
```

```text
Latte 2
```

You describe the envelope once and use it for everything.

## Not everything is allowed: `extends`

Sometimes the gap needs a condition. This function wants to compare prices, so there must **be** a price:

```ts
function cheapest<T>(items: T[]): T | undefined {
  return items.toSorted((a, b) => a.price - b.price)[0]; // error
}
```

```text
Property 'price' does not exist on type 'T'.
```

TypeScript is right: `T` could be anything, even a text. So we say what is needed at least:

```ts
function cheapest<T extends { price: number }>(items: T[]): T | undefined {
  return items.toSorted((a, b) => a.price - b.price)[0];
}

const best = cheapest([
  { name: "Latte", price: 3.5 },
  { name: "Tea", price: 2 },
]);

console.log(best?.name);
```

```text
Tea
```

`T extends { price: number }` means: "any kind of thing, **but it must have a price**".

Notice that `best?.name` works. The function knows nothing about names, but the type was kept.

If something without a price comes along, you see it at once:

```ts
function cheapest<T extends { price: number }>(items: T[]): T | undefined {
  return items.toSorted((a, b) => a.price - b.price)[0];
}

cheapest([{ name: "Water" }]); // error
```

```text
Object literal may only specify known properties, and 'name' does not exist in type '{ price: number; }'.
```

## Only names that really exist: `keyof`

```ts
type Coffee = { name: string; price: number };

function get<T, K extends keyof T>(thing: T, key: K): T[K] {
  return thing[key];
}

const latte: Coffee = { name: "Latte", price: 3.5 };
console.log(get(latte, "price").toFixed(2));
```

```text
3.50
```

`keyof Coffee` is `"name" | "price"`: all names of the fields. So you cannot ask for a field that does not exist. And TypeScript even knows that you get a number for `"price"`.

You will not write this often. But you will see it in libraries, and now you can read it.

## When do I need generics?

Ask yourself: **"Does what comes out have the same kind as what goes in?"**

- Yes, and it should work for many kinds: use a generic.
- It only works with coffees anyway: just write `Coffee`.

A sign of too much: if `T` appears only **once** in the whole function, you probably do not need it.

## Common mistakes

- **Generics everywhere.** Start with a normal type. Make it generic when you need it for a second kind.
- **Using `any`** where a `T` would keep the type.
- **Being afraid of `<T>`.** Say aloud: "of the kind T".

## Check yourself

1. What does `<T>` mean in a function?
2. Write a function `last` that gives back the last thing of any list.
3. What does `T extends { id: number }` require?
4. Why is `T` better than `any` here?

## Answers

1. There is a gap for a type. It is filled in when the function is used.
2. `function last<T>(list: T[]): T | undefined { return list.at(-1); }`
3. The thing must have at least a field `id` with a number.
4. TypeScript remembers which kind goes in, and so it knows what comes out. With `any`, it forgets everything.
