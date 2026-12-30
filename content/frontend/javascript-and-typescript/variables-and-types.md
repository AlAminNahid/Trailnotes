---
title: Variables and types
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A program must remember things: a name, a price, how many cups are in the cart. For this it uses **variables**.

## Think of a box with a name on it

A variable is a box. You write a name on it, and you put something inside. Later you say the name, and you get what is in the box.

## In JavaScript

```js
const shop = "Bean & Cup";
let cups = 2;

console.log(shop);
console.log(cups);

cups = 3;
console.log(cups);
```

```text
Bean & Cup
2
3
```

There are two words for making a box:

- **`const`**: the box is closed. You cannot put something else in.
- **`let`**: the box stays open. You can change the value later.

**Which one should you take?** Always start with `const`. Change it to `let` only when you really have to change the value. Then everybody who reads your code knows which values can change.

If you try to change a `const`, the program stops:

```js
const shop = "Bean & Cup";
shop = "Tea House";
```

```text
TypeError: Assignment to constant variable.
```

(In old code you will also see `var`. It behaves in a strange way, so do not use it any more.)

## The kinds of values

| Kind | Name | Example |
| --- | --- | --- |
| Text | `string` | `"Latte"` |
| Number | `number` | `3.5` |
| Yes or no | `boolean` | `true` or `false` |
| Nothing here yet | `undefined` | A variable without a value |
| Empty on purpose | `null` | "This guest has no phone" |

Text always stands in quotation marks. `"5"` is a **text** that looks like a number, and `5` is a **number**. This small difference is the reason for many mistakes.

With `typeof`, you can ask for the kind:

```js
console.log(typeof "Latte");
console.log(typeof 3.5);
console.log(typeof true);
```

```text
string
number
boolean
```

## In TypeScript

In TypeScript, you can write the kind behind the name, after a colon:

```ts
const shop: string = "Bean & Cup";
let cups: number = 2;
let isOpen: boolean = true;

console.log(shop, cups, isOpen);
```

```text
Bean & Cup 2 true
```

Now the box has a label, and only the right kind may go in:

```ts
let cups: number = 2;
cups = "three"; // error
```

```text
Type 'string' is not assignable to type 'number'.
```

In JavaScript, this is allowed. The box was for a number, and suddenly there is a text inside. Somewhere later, a calculation goes wrong.

## You do not have to write every type

TypeScript is clever. If you give a value at once, it **sees** the kind by itself:

```ts
let cups = 2;
cups = "three"; // error
```

```text
Type 'string' is not assignable to type 'number'.
```

You wrote no type at all, but TypeScript knows: there is a `2` in the box, so it is a box for numbers. This is called **type inference**.

So a simple rule is:

- **There is a value right away?** Do not write the type.
- **The value comes later?** Write the type.

```ts
let winner: string;
winner = "Mina";
console.log(winner);
```

```text
Mina
```

## The type that you should avoid: `any`

`any` means "I do not care what is inside". With it, TypeScript stops checking:

```ts
let price: any = 3;
price = "free";
price = true;
console.log(price);
```

```text
true
```

No error, no help. You are back in JavaScript. Use `any` only if you really have no other way. If you do not know the kind yet, there is a safer word, `unknown`. With it, TypeScript asks you to check the value before you use it.

## Good names

A good name saves you a comment.

| Bad | Good |
| --- | --- |
| `x` | `price` |
| `data2` | `openOrders` |
| `flag` | `isOpen` |

In JavaScript and TypeScript, people write names in **camelCase**: the first word is small, and each new word starts with a big letter. Capital letters matter: `cups` and `Cups` are two different boxes.

## Common mistakes

- **Using `let` everywhere.** Start with `const`.
- **Forgetting the quotation marks.** `const name = Mina` looks for a *variable* called Mina.
- **Mixing up `"5"` and `5`.**
- **Writing `any` to get rid of an error.** The error was trying to help you.

## Check yourself

1. When do you use `const`, and when `let`?
2. What is the difference between `7` and `"7"`?
3. You write `let age = 30;` in TypeScript. Which type does `age` have?
4. Why should you avoid `any`?

## Answers

1. `const` for everything that does not change, and that is most things. `let` only when you must change the value.
2. `7` is a number. `"7"` is a text.
3. `number`. TypeScript sees it from the value.
4. TypeScript then checks nothing, and you lose the help.
