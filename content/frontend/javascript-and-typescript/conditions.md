---
title: Conditions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A program often has to decide: is the shop open? Is there enough money? Depending on the answer, it does different things.

## Think of a fork in the road

You come to a fork. A sign says: "Car? Go left. Bicycle? Go right." You take **one** way and not both. `if` and `else` are such a sign.

## In JavaScript: `if` and `else`

```js
const money = 5;
const price = 3;

if (money >= price) {
  console.log("Here is your coffee.");
} else {
  console.log("Sorry, that is not enough.");
}
```

```text
Here is your coffee.
```

Read it aloud: "**If** the money is at least the price, do this. **Otherwise**, do that."

With `else if`, you can ask more questions. JavaScript goes from top to bottom and takes the **first** answer that fits:

```js
const cups = 6;

if (cups >= 10) {
  console.log("One cup is free!");
} else if (cups >= 5) {
  console.log("You get a cookie.");
} else {
  console.log("Thank you!");
}
```

```text
You get a cookie.
```

So start with the strictest question. If `cups >= 5` stood at the top, nobody would ever get the free cup.

## The short form: `? :`

If you only choose between two **values**, there is a short form:

```js
const isMember = true;
const price = isMember ? 2 : 3;
console.log(price);
```

```text
2
```

"Is it a member? Then 2, otherwise 3." Use it for short things only. If it gets long, `if` is easier to read.

## Many fixed values: `switch`

```js
const size = "medium";
let price;

switch (size) {
  case "small":
    price = 2;
    break;
  case "medium":
    price = 3;
    break;
  default:
    price = 4;
}

console.log(price);
```

```text
3
```

Do not forget `break`. Without it, the program simply walks on into the next case.

## What counts as "yes"?

You can also put something into an `if` that is not `true` or `false`. JavaScript then decides by itself. These values count as **no**:

- `false`, `0`, `""` (empty text), `null`, `undefined`, `NaN`

**Everything else** counts as yes. This is practical:

```js
const name = "";

if (name) {
  console.log(`Hello, ${name}!`);
} else {
  console.log("Please enter your name.");
}
```

```text
Please enter your name.
```

But it can also be a trap. `0` counts as no, although it may be a good value:

```js
const cupsInStock = 0;

if (cupsInStock) {
  console.log("We know the number.");
} else {
  console.log("We do not know the number.");
}
```

```text
We do not know the number.
```

That is wrong: we **do** know the number. It is zero. If zero or an empty text is a good value, ask exactly: `if (cupsInStock !== undefined)`.

## Leave early

Many `if`s inside each other are hard to read. Often it is better to deal with the problems first and leave:

```js
function order(isOpen, money) {
  if (!isOpen) return "We are closed.";
  if (money < 3) return "That is not enough.";
  return "Here is your coffee.";
}

console.log(order(true, 5));
console.log(order(false, 5));
```

```text
Here is your coffee.
We are closed.
```

(You will learn more about functions soon.) The good case is at the end, without any nesting.

## What does TypeScript add?

`if`, `switch` and `? :` are the same. But TypeScript **thinks along**. Inside an `if`, it knows more about your value than before:

```ts
function show(value: string | number) {
  if (typeof value === "string") {
    return value.toUpperCase();
  }
  return value.toFixed(2);
}

console.log(show("latte"));
console.log(show(3.5));
```

```text
LATTE
3.50
```

`string | number` means "a text **or** a number". Inside the `if`, TypeScript knows that it is a text, so `toUpperCase` is fine. After it, only a number is possible.

If you forget to ask, it warns you:

```ts
function show(value: string | number) {
  return value.toUpperCase(); // error
}
```

```text
Property 'toUpperCase' does not exist on type 'string | number'.
```

It also finds a `case` that can never happen, such as a typing mistake:

```ts
function price(size: "small" | "large") {
  switch (size) {
    case "smal": // error
      return 2;
    default:
      return 4;
  }
}
```

```text
Type '"smal"' is not comparable to type '"small" | "large"'.
```

In JavaScript, nobody tells you, and the small coffee costs 4. You will learn more about types with `|` in *This or that: union types*.

## Common mistakes

- **`if (size = "small")`** with one `=`. This puts a value in and is always "yes".
- **The wrong order** of `else if`. The strictest question comes first.
- **A forgotten `break`** in a `switch`.
- **`if (count)`** when 0 is a good value.

## Check yourself

1. A customer has bought 12 cups. What does the second example print?
2. Write in short form: if `isRaining` is true, the text is `"Take an umbrella"`, otherwise `"Enjoy the sun"`.
3. Which of these count as "no": `0`, `"0"`, `""`, `"no"`?
4. How does TypeScript know that `value` is a text inside the `if`?

## Answers

1. `One cup is free!`, because the first question already fits.
2. `isRaining ? "Take an umbrella" : "Enjoy the sun"`.
3. `0` and `""`. The texts `"0"` and `"no"` are not empty, so they count as yes.
4. You asked with `typeof`. TypeScript reads your question and understands what it means.
