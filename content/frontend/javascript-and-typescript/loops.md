---
title: Loops
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Computers are good at one thing that people hate: doing the same thing again and again without getting tired. A **loop** repeats a piece of code.

## Think of washing dishes

You do not write down: "wash plate 1, wash plate 2, wash plate 3". You say: "**for every plate**: wash it." The instruction is short, no matter whether there are 3 plates or 300.

## For every thing in a list: `for...of`

This is the loop that you will use most:

```js
const drinks = ["Espresso", "Latte", "Tea"];

for (const drink of drinks) {
  console.log(`We have ${drink}.`);
}
```

```text
We have Espresso.
We have Latte.
We have Tea.
```

`drinks` is a list (an **array**, more in a later note). The loop takes one thing after another and calls it `drink`.

If you also need the position, use `entries()`:

```js
const drinks = ["Espresso", "Latte"];

for (const [index, drink] of drinks.entries()) {
  console.log(`${index + 1}. ${drink}`);
}
```

```text
1. Espresso
2. Latte
```

Computers start to count at **0**. So we add 1 for people.

## A certain number of times: `for`

```js
for (let i = 1; i <= 3; i++) {
  console.log(`Cup number ${i}`);
}
```

```text
Cup number 1
Cup number 2
Cup number 3
```

There are three parts in the brackets:

1. `let i = 1`: **start** with 1.
2. `i <= 3`: go on **as long as** this is true.
3. `i++`: after each round, **add 1**.

## As long as something is true: `while`

Use `while` when you do not know how many rounds you need:

```js
let water = 10;
let cups = 0;

while (water >= 3) {
  water = water - 3;
  cups++;
}

console.log(`${cups} cups, and ${water} is left over`);
```

```text
3 cups, and 1 is left over
```

Something inside the loop **must** change, so that it ends at some point. If `water` never got smaller, the loop would run for ever and your page would freeze. (If this happens in the terminal, press Ctrl+C.)

## Stop early or skip one

- **`break`** ends the loop.
- **`continue`** skips the rest of this round and goes on with the next.

```js
const orders = ["Latte", "", "Tea", "STOP", "Espresso"];

for (const order of orders) {
  if (order === "") continue;
  if (order === "STOP") break;
  console.log(order);
}
```

```text
Latte
Tea
```

The empty order was skipped. At "STOP" the loop ended, so nobody made the espresso.

## Collecting something

A very common pattern: start with an empty result and add something in each round.

```js
const prices = [2, 3, 4];
let sum = 0;

for (const price of prices) {
  sum += price;
}

console.log(sum);
```

```text
9
```

`sum` must stand **outside** the loop. Inside, it would start at 0 again in every round.

## What does TypeScript add?

Very little, because loops are the same. TypeScript knows what is in the list, so it also knows what `drink` is, and you do not write any type:

```ts
const drinks = ["Espresso", "Latte"];

for (const drink of drinks) {
  console.log(drink.toFixed(2)); // error
}
```

```text
Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?
```

`toFixed` is for numbers, but the list contains texts. (The question at the end is only a guess. Here it does not help us.)

One more tip for both languages: there is also `for...in`. It goes through the **names** in an object and not through the values of a list. For lists, always take `for...of`.

## Which loop should I take?

| You want | Use |
| --- | --- |
| Everything in a list | `for...of` |
| A fixed number of rounds | `for` |
| "Until it is finished" | `while` |
| A new list made from an old one | `map` or `filter` (in a later note) |

## Common mistakes

- **One round too many or too few.** Check the start and the end: `<` or `<=`?
- **A loop that never ends.** Does something change in each round?
- **The sum is inside the loop.**
- **`for...in` for a list.** Take `for...of`.

## Check yourself

1. How many times does `for (let i = 0; i < 5; i++)` run?
2. Which loop do you take to print every name in a list?
3. What is the difference between `break` and `continue`?
4. Write a loop that prints the numbers from 10 down to 1.

## Answers

1. Five times, with `i` from 0 to 4.
2. `for...of`.
3. `break` ends the whole loop. `continue` skips only this round.
4. `for (let i = 10; i >= 1; i--) { console.log(i); }`
