---
title: Handling errors
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Things go wrong: a guest types letters where a number should be, the internet is gone, or a file is missing. A good program expects this and stays calm.

## Think of a circus

An acrobat on the rope can fall. That is why there is a **net**. The acrobat **tries** the trick, and if it goes wrong, the net **catches** them. After that, the show goes on.

## What happens without a net

```js
const order = JSON.parse("this is not JSON");
console.log("The shop is open");
```

```text
SyntaxError: Unexpected token 'h', "this is not JSON" is not valid JSON
```

The second line never runs. An error **stops the program**.

(`JSON.parse` turns a text into an object. You will learn more about it in *Saving data in the browser*.)

## `try` and `catch`

```js
try {
  const order = JSON.parse("this is not JSON");
  console.log("Order received", order);
} catch (error) {
  console.log("We could not read this order.");
}

console.log("The shop is open");
```

```text
We could not read this order.
The shop is open
```

- **`try`**: "try this".
- **`catch`**: "if something breaks, come here". What stands after the broken line in the `try` part is skipped.
- After that, the program goes on normally.

There is also **`finally`**. It always runs, whether something went wrong or not. It is good for tidying up, such as hiding a "Loading" sign.

## Reporting an error yourself: `throw`

Your own functions can also say "I cannot do that":

```js
function pay(money, price) {
  if (money < price) {
    throw new Error(`You need ${price - money} more`);
  }
  return money - price;
}

try {
  console.log(pay(5, 3));
  console.log(pay(1, 3));
} catch (error) {
  console.log(error.message);
}
```

```text
2
You need 2 more
```

`throw` stops the function at once and jumps to the nearest `catch`. In `error.message`, you find the text that you wrote.

Always throw `new Error(...)` and never only a text. The error then also knows **where** it happened, and that helps you when you search.

## In TypeScript

`try` and `catch` are the same. But there is one surprise:

```ts
try {
  JSON.parse("oops");
} catch (error) {
  console.log(error.message); // error
}
```

```text
'error' is of type 'unknown'.
```

Why? In JavaScript, one can throw **anything**, even a number. So TypeScript does not know what arrives, and it is honest about it: `unknown`. Ask first:

```ts
function readable(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}

try {
  throw new Error("The milk is empty");
} catch (error) {
  console.log(readable(error));
}
```

```text
The milk is empty
```

`error instanceof Error` means: "Is this a real error object?" After that, TypeScript knows that there is a `message`.

One more thing to know: a type does **not** show that a function can throw. `pay(money: number, price: number): number` looks harmless. So write it in a comment, or use the next way.

## The other way: give back the result as an object

If a problem is **normal**, you do not need an alarm. A wrong password is not a disaster. Then give back an object that says how it went:

```ts
type Result = { ok: true; change: number } | { ok: false; reason: string };

function pay(money: number, price: number): Result {
  if (money < price) return { ok: false, reason: `You need ${price - money} more` };
  return { ok: true, change: money - price };
}

const result = pay(1, 3);

if (result.ok) {
  console.log(`Your change: ${result.change}`);
} else {
  console.log(result.reason);
}
```

```text
You need 2 more
```

This is the pattern with the label from *"This or that"*. The advantage: TypeScript **forces** you to look at `ok` before you use `change`. Nobody can forget the bad case.

| Use `throw` when... | Give back a result when... |
| --- | --- |
| Something is really broken | The problem is part of normal life |
| The program cannot go on here | The user should see a message |

## Good error messages

| Bad | Good |
| --- | --- |
| "Error" | "The file prices.json was not found" |
| "Invalid input" | "The number of cups must be at least 1" |

Say **what** was wrong and, if possible, **what to do**. In the log, developers may see all details. Visitors get a friendly sentence without secrets.

## Reading an error message

```text
TypeError: Cannot read properties of undefined (reading 'name')
    at showGuest (shop.js:12:25)
    at main (shop.js:20:3)
```

1. **The first line** says what happened: you wanted to read `name` from something that does not exist.
2. **The second line** says where: file `shop.js`, line **12**.
3. The lines below say who called this function.

Start with the first line that shows a file of **yours**.

## Common mistakes

- **An empty `catch`.** `catch (error) {}` hides the problem, and you search for hours. At least write it to the log.
- **One huge `try` around everything.** You no longer know what went wrong. Keep it small.
- **Throwing a text** and not `new Error(...)`.
- **Catching an error although you can do nothing about it.** Then let it go on to somebody who can.

## Check yourself

1. What happens to the lines after the broken line in a `try`?
2. How do you report an error yourself?
3. Why is `error` of the type `unknown` in TypeScript?
4. A guest enters a wrong voucher code. Do you throw an error or give back a result?

## Answers

1. They are skipped. The program jumps to `catch`.
2. With `throw new Error("what went wrong")`.
3. In JavaScript, anything can be thrown. So you have to check first what arrived.
4. Give back a result. A wrong code is something normal, and the guest should simply see a message.
