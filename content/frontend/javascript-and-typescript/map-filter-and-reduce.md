---
title: map, filter and reduce
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You often want to make something new from a list: all the names, only the cheap ones, or the sum. You can do it with a loop. But for these three jobs there are ready-made tools, and you will see them in every modern project.

## Think of a conveyor belt

Boxes roll through a factory on a belt.

- **`map`** is a machine that **changes** every box. As many boxes come out as went in.
- **`filter`** is a worker who **takes out** some boxes. Fewer come out.
- **`reduce`** is a press that makes **one single** big box from all of them.

The original boxes stay as they are. You always get something new.

## `map`: change everything

```js
const coffees = [
  { name: "Espresso", price: 2 },
  { name: "Latte", price: 3.5 },
];

const names = coffees.map((coffee) => coffee.name);
console.log(names);
```

```text
[ 'Espresso', 'Latte' ]
```

`map` takes one coffee after another, gives it to your small function and collects the results.

With a loop, the same would be longer:

```js
const coffees = [{ name: "Espresso" }, { name: "Latte" }];

const names = [];
for (const coffee of coffees) {
  names.push(coffee.name);
}
console.log(names);
```

```text
[ 'Espresso', 'Latte' ]
```

Both are right. With `map`, you see at once what is happening: "a new list with something from each one".

## `filter`: keep only some

```js
const prices = [2, 3.5, 5, 1];

const cheap = prices.filter((price) => price < 3);
console.log(cheap);
```

```text
[ 2, 1 ]
```

Your function answers **yes or no** for each one. On "yes", it stays.

## `find`, `some` and `every`

These three belong to the family:

```js
const coffees = [
  { name: "Espresso", price: 2 },
  { name: "Latte", price: 3.5 },
];

console.log(coffees.find((coffee) => coffee.price > 3));
console.log(coffees.some((coffee) => coffee.price > 5));
console.log(coffees.every((coffee) => coffee.price > 1));
```

```text
{ name: 'Latte', price: 3.5 }
false
true
```

- `find`: the **first** one that fits (or `undefined`).
- `some`: is there **at least one**?
- `every`: does it fit for **all**?

## `reduce`: make one thing from all

```js
const prices = [2, 3, 4];

const sum = prices.reduce((soFar, price) => soFar + price, 0);
console.log(sum);
```

```text
9
```

This is the most difficult of the three. Go through it slowly:

| Round | `soFar` | `price` | Result |
| --- | --- | --- | --- |
| 1 | 0 (the start value) | 2 | 2 |
| 2 | 2 | 3 | 5 |
| 3 | 5 | 4 | **9** |

The `0` at the end is the **start value**. Never forget it, because without it an empty list stops the program.

If you find `reduce` hard to read, use a loop. A clear loop is better than a clever `reduce`.

## One after another

Because each step gives a new list, you can put them in a row:

```js
const orders = [
  { drink: "Latte", price: 3.5, paid: true },
  { drink: "Tea", price: 2, paid: false },
  { drink: "Mocha", price: 4, paid: true },
];

const text = orders
  .filter((order) => order.paid)
  .map((order) => order.drink)
  .join(", ");

console.log(text);
```

```text
Latte, Mocha
```

Read it from top to bottom: "take the orders, keep the paid ones, take the names, put commas between them".

## In TypeScript

You write the types **once**, on the list. Everything else follows by itself:

```ts
type Coffee = { name: string; price: number };

const coffees: Coffee[] = [
  { name: "Espresso", price: 2 },
  { name: "Latte", price: 3.5 },
];

const names = coffees.map((coffee) => coffee.name);
const cheap = coffees.filter((coffee) => coffee.price < 3);

console.log(names.length, cheap.length);
```

```text
2 1
```

TypeScript knows that `names` is a `string[]` and `cheap` a `Coffee[]`. Point at the name in your editor, and you will see it.

If you make a mistake in a row, it is found at the right place:

```ts
const names = ["Espresso", "Latte"];
const prices = names.map((name) => name.length).map((n) => n.toUpperCase()); // error
```

```text
Property 'toUpperCase' does not exist on type 'number'.
```

After the first `map`, we have numbers and no longer texts.

When `reduce` builds something that starts empty, tell TypeScript what it will become:

```ts
const drinks = ["tea", "latte", "tea"];

const counts = drinks.reduce<Record<string, number>>((soFar, drink) => {
  soFar[drink] = (soFar[drink] ?? 0) + 1;
  return soFar;
}, {});

console.log(counts);
```

```text
{ tea: 2, latte: 1 }
```

`Record<string, number>` means "an object with texts as names and numbers as values". `??` means "if there is nothing yet, take 0". You will meet both again.

## Which one do I need?

| I want | Use |
| --- | --- |
| Something from **every** one | `map` |
| Only **some** of them | `filter` |
| The **first** one that fits | `find` |
| **One** result from all | `reduce` or a loop |
| Only do something, such as print | `for...of` |

## Common mistakes

- **Curly brackets without `return`.** `map((c) => { c.name })` gives a list full of `undefined`.
- **`map` only to print something.** `map` is for making a new list. To do something, use `for...of`.
- **`reduce` without a start value.**
- **`filter` when you want one thing.** `filter` always gives a list. `find` gives one.

## Check yourself

1. Make a list with the doubles of `[1, 2, 3]`.
2. From a list of guests, keep only those who are at least 18.
3. What is the difference between `filter` and `find`?
4. What does `[].map((x) => x * 2)` give you?

## Answers

1. `[1, 2, 3].map((n) => n * 2)` gives `[2, 4, 6]`.
2. `guests.filter((guest) => guest.age >= 18)`.
3. `filter` gives a list with everything that fits. `find` gives only the first one, or `undefined`.
4. An empty list `[]`. Nothing in, nothing out.
