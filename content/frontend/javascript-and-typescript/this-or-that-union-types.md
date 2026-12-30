---
title: '"This or that": union types and null'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Often a value can be one of a few things: small **or** large, a number **or** nothing. TypeScript can describe exactly this, and it is one of its most useful features.

## Think of a traffic light

A traffic light is red, yellow **or** green. It is never blue, and never "maybe". If somebody says "the light is purple", you know that something is wrong. A **union type** is such a list of allowed values.

## In JavaScript: any text is allowed

```js
function price(size) {
  if (size === "small") return 2;
  if (size === "large") return 4;
}

console.log(price("large"));
console.log(price("Large"));
```

```text
4
undefined
```

A capital letter, and the price is gone. JavaScript says nothing.

## In TypeScript: only these values

```ts
type Size = "small" | "large";

function price(size: Size): number {
  if (size === "small") return 2;
  return 4;
}

console.log(price("large"));
```

```text
4
```

The line `|` means **or**. `Size` is not "any text". It is exactly one of these two words:

```ts
type Size = "small" | "large";

const mySize: Size = "Large"; // error
```

```text
Type '"Large"' is not assignable to type 'Size'. Did you mean '"large"'?
```

Your editor even offers you the two words while you type.

## Different kinds: `string | number`

```ts
function showTable(table: string | number): string {
  if (typeof table === "number") {
    return `Table number ${table.toFixed(0)}`;
  }
  return `Table ${table.toUpperCase()}`;
}

console.log(showTable(4));
console.log(showTable("window"));
```

```text
Table number 4
Table WINDOW
```

As long as TypeScript does not know which one it is, you may only do what works with **both**. So you first ask with `typeof`. After your question, TypeScript knows more. This is called **narrowing**: from many possibilities, only one is left.

## "Perhaps there is nothing": `null` and `undefined`

This is the most common mistake in JavaScript:

```js
const guests = [{ name: "Ali", phone: "123" }];

const guest = guests.find((g) => g.name === "Sara");
console.log(guest.phone);
```

```text
TypeError: Cannot read properties of undefined (reading 'phone')
```

`find` looks for the first thing in the list that fits. There is no Sara, so you get `undefined`. And `undefined` has no phone. The program stops.

**TypeScript warns you before:**

```ts
const guests = [{ name: "Ali", phone: "123" }];

const guest = guests.find((g) => g.name === "Sara");
console.log(guest.phone); // error
```

```text
'guest' is possibly 'undefined'.
```

It says: "Perhaps there is nobody. What will you do then?" You answer with an `if`:

```ts
const guests = [{ name: "Ali", phone: "123" }];

const guest = guests.find((g) => g.name === "Sara");

if (guest) {
  console.log(guest.phone);
} else {
  console.log("We do not know this guest.");
}
```

```text
We do not know this guest.
```

Inside the `if`, TypeScript knows that the guest exists.

### `null` or `undefined`?

- **`undefined`**: nobody has put anything here.
- **`null`**: somebody has said on purpose "there is nothing".

```ts
type Guest = { name: string; table: number | null };

const ali: Guest = { name: "Ali", table: null };
console.log(ali.table === null ? "Ali is still waiting" : `Table ${ali.table}`);
```

```text
Ali is still waiting
```

## Objects with a label

This pattern is very useful in real apps. Each possibility gets a field with a **fixed word**, here `status`:

```ts
type Order =
  | { status: "waiting"; minutes: number }
  | { status: "ready"; counter: string }
  | { status: "cancelled" };

function describe(order: Order): string {
  switch (order.status) {
    case "waiting":
      return `Please wait ${order.minutes} minutes`;
    case "ready":
      return `Ready at counter ${order.counter}`;
    case "cancelled":
      return "This order was cancelled";
  }
}

console.log(describe({ status: "waiting", minutes: 5 }));
console.log(describe({ status: "ready", counter: "B" }));
```

```text
Please wait 5 minutes
Ready at counter B
```

As soon as you ask for the `status`, TypeScript knows which other fields there are. If you ask for the wrong one, it tells you:

```ts
type Order = { status: "waiting"; minutes: number } | { status: "ready"; counter: string };

function describe(order: Order): string {
  if (order.status === "waiting") {
    return order.counter; // error
  }
  return order.counter;
}
```

```text
Property 'counter' does not exist on type '{ status: "waiting"; minutes: number; }'.
```

And if you add a new status one day and forget it in the `switch`, TypeScript complains that the function no longer always returns something. It reminds you of the places that you have to change.

## The dangerous shortcut: `!`

You will sometimes see an exclamation mark:

```ts
const guests = [{ name: "Ali", phone: "123" }];
const guest = guests.find((g) => g.name === "Ali");
console.log(guest!.phone);
```

```text
123
```

`guest!` means: "Believe me, it is there." TypeScript believes you and stops checking. If you are wrong, the program breaks. An honest `if` is nearly always better.

## Common mistakes

- **`string` when only a few words are allowed.** `"small" | "large"` finds typing mistakes.
- **`!` to get rid of the error.** You only hide the problem.
- **`if (price)`** to check whether there is a price. 0 also counts as "no". Ask `price !== undefined`.

## Check yourself

1. Write a type `Day` that allows only `"sat"` and `"sun"`.
2. What does "possibly undefined" mean, and how do you react?
3. What is the difference between `null` and `undefined`?
4. Why is `"open" | "closed"` better than `string` for the state of a shop?

## Answers

1. `type Day = "sat" | "sun";`
2. The value could be missing. Check it first, for example with `if (value)`, and decide what should happen otherwise.
3. `undefined` means that nothing was set. `null` means that somebody has set "nothing" on purpose.
4. A typing mistake such as `"opne"` is found at once, and the editor offers the right words.
