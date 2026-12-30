---
title: 'Project: shopping bill'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

You know variables, conditions, loops, functions, lists and objects. That is enough for a real little program. You will write the bill for a coffee shop, **first in JavaScript and then in TypeScript**.

## What it does

The program gets a list of orders and prints a bill:

```text
--- Bean & Cup ---
2 x Latte     7.00
1 x Tea       2.00
3 x Cookie    4.50
------------------
Sum          13.50
Discount     -1.35
To pay       12.15
```

The rules are:

- From 10 euros, the guest gets a discount of 10%.
- If the list is empty, the program prints `The cart is empty.`

## What you practise

Objects in a list, `for...of`, small functions, money in cents, and moving a program from JavaScript to TypeScript.

## Plan first

Write the steps in your own words before you write code:

1. For each item: price times count.
2. Add everything up.
3. Is the sum at least 10 euros? Then calculate the discount.
4. Print the lines.

Each step becomes a small function.

## Hints

- **Count in cents.** 3.50 euros are 350 cents. Divide by 100 only when you print.
- `text.padEnd(12)` fills a text with spaces at the end until it is 12 characters long. `padStart(6)` fills it at the beginning. With them, your columns line up.
- `Math.round(...)` rounds to a whole number.

## Step 1: JavaScript

```js
const DISCOUNT_FROM = 1000; // 10 euros, in cents

function calculateSum(items) {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.count;
  }
  return sum;
}

function calculateDiscount(sum) {
  if (sum < DISCOUNT_FROM) return 0;
  return Math.round(sum * 0.1);
}

function formatMoney(cents) {
  return (cents / 100).toFixed(2).padStart(6);
}

function printBill(items) {
  if (items.length === 0) {
    console.log("The cart is empty.");
    return;
  }

  console.log("--- Bean & Cup ---");
  for (const item of items) {
    const label = `${item.count} x ${item.name}`;
    console.log(label.padEnd(12) + formatMoney(item.price * item.count));
  }

  const sum = calculateSum(items);
  const discount = calculateDiscount(sum);
  console.log("------------------");
  console.log("Sum".padEnd(12) + formatMoney(sum));
  if (discount > 0) {
    console.log("Discount".padEnd(12) + formatMoney(-discount));
  }
  console.log("To pay".padEnd(12) + formatMoney(sum - discount));
}

printBill([
  { name: "Latte", price: 350, count: 2 },
  { name: "Tea", price: 200, count: 1 },
  { name: "Cookie", price: 150, count: 3 },
]);
```

```text
--- Bean & Cup ---
2 x Latte     7.00
1 x Tea       2.00
3 x Cookie    4.50
------------------
Sum          13.50
Discount     -1.35
To pay       12.15
```

## Step 2: make a mistake on purpose

Write one item like this and run the JavaScript program again:

```js
const item = { name: "Latte", prize: 350, count: 2 };
console.log(item.price * item.count);
```

```text
NaN
```

There is a `z` in `prize`. The program does not complain. It prints `NaN`, and your guest gets a strange bill.

## Step 3: TypeScript

Copy the file to `bill.ts`. Only a few places change. First, we describe what an item looks like. Then we add the types to the functions:

```ts
type Item = {
  name: string;
  price: number; // in cents
  count: number;
};

const DISCOUNT_FROM = 1000; // 10 euros, in cents

function calculateSum(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.count;
  }
  return sum;
}

function calculateDiscount(sum: number): number {
  if (sum < DISCOUNT_FROM) return 0;
  return Math.round(sum * 0.1);
}

function formatMoney(cents: number): string {
  return (cents / 100).toFixed(2).padStart(6);
}

function printBill(items: Item[]): void {
  if (items.length === 0) {
    console.log("The cart is empty.");
    return;
  }

  console.log("--- Bean & Cup ---");
  for (const item of items) {
    const label = `${item.count} x ${item.name}`;
    console.log(label.padEnd(12) + formatMoney(item.price * item.count));
  }

  const sum = calculateSum(items);
  const discount = calculateDiscount(sum);
  console.log("------------------");
  console.log("Sum".padEnd(12) + formatMoney(sum));
  if (discount > 0) {
    console.log("Discount".padEnd(12) + formatMoney(-discount));
  }
  console.log("To pay".padEnd(12) + formatMoney(sum - discount));
}

printBill([
  { name: "Latte", price: 350, count: 2 },
  { name: "Tea", price: 200, count: 1 },
]);
```

```text
--- Bean & Cup ---
2 x Latte     7.00
1 x Tea       2.00
------------------
Sum           9.00
To pay        9.00
```

(`type Item` gives a name to the description. You will learn more about it in the next note.)

Now make the same mistake again:

```ts
type Item = { name: string; price: number; count: number };

const item: Item = { name: "Latte", prize: 350, count: 2 }; // error
```

```text
Object literal may only specify known properties, but 'prize' does not exist in type 'Item'. Did you mean to write 'price'?
```

You see the mistake **before** the first guest does.

## Look at it again

- The **code inside** the functions is exactly the same in both versions. Only the labels are new.
- **Calculating and printing are separate.** `calculateDiscount` knows nothing about the screen, so you can test it easily.
- The number 1000 has a **name**. If the rule changes, you change one line.

## Check it

- [ ] What does the program print for an empty list?
- [ ] What happens at exactly 10.00 euros? And at 9.99?
- [ ] Run `npx tsc` on the TypeScript version. Does it show nothing?
- [ ] Give the wrong type on purpose, such as `count: "two"`. Do you understand the message?

## Make it better

1. Members get 15% and not 10%. Add a second parameter `isMember`.
2. Show how many things the guest bought in total.
3. A count must be at least 1. What should happen with `count: 0` or `count: -2`? TypeScript cannot find this for you. Why not?
