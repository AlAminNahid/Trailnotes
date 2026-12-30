---
title: Promises, async and await
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Some things take time: loading data from the internet, reading a file, waiting for a person. JavaScript does not stand around while it waits. It goes on with other work and comes back later.

## Think of a buzzer in a restaurant

You order at the counter and get a **buzzer**. You do not stand there and wait. You sit down and talk with your friends. When the food is ready, it buzzes, and you fetch it.

In JavaScript, this buzzer is called a **promise**: "You do not have the food yet, but I promise that you will hear from me." There are three states:

- **pending**: still cooking,
- **fulfilled**: ready, here is your food,
- **rejected**: sorry, something went wrong.

## JavaScript does not wait

```js
console.log("1. Order the coffee");

setTimeout(() => {
  console.log("3. The coffee is ready");
}, 100);

console.log("2. Read the newspaper");
```

```text
1. Order the coffee
2. Read the newspaper
3. The coffee is ready
```

`setTimeout` runs a function later, here after 100 milliseconds. Look at the order: number 2 comes **before** number 3, although it stands below. JavaScript only installed the alarm clock and went on.

This is called **asynchronous**.

## `await`: wait for the promise

For practice, we build a coffee machine that needs some time:

```js
function makeCoffee(name) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`${name} is ready`), 100);
  });
}

const coffee = await makeCoffee("Latte");
console.log(coffee);
console.log("Enjoy!");
```

```text
Latte is ready
Enjoy!
```

You will rarely write `new Promise` yourself. Most of the time, you get promises from others, for example from `fetch` in the next note. What you need every day is `await`:

> **`await` means: "Wait here until the promise is finished, and give me the result."**

While this function waits, the rest of the page still works. Buttons react, and animations run.

### What if you forget `await`?

```js
function makeCoffee() {
  return Promise.resolve("Latte");
}

console.log(makeCoffee());
console.log(await makeCoffee());
```

```text
Promise { 'Latte' }
Latte
```

Without `await`, you hold the **buzzer** in your hand and not the coffee. If you ever see `[object Promise]` on your page, you know what is missing.

## `async`: a function that waits

If you want to use `await` inside a function, write `async` in front of it:

```js
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function breakfast() {
  console.log("Water on");
  await wait(50);
  console.log("Coffee ready");
  return "Good morning";
}

const text = await breakfast();
console.log(text);
```

```text
Water on
Coffee ready
Good morning
```

An `async` function **always** gives back a promise. So whoever calls it needs `await` too.

(`await` without a function around it works only in modules, that is with `type="module"` or with our setting in `package.json`.)

## When something goes wrong

You already know the net: `try` and `catch`. It also catches broken promises, if you use `await`:

```js
async function makeCoffee() {
  throw new Error("No more milk");
}

try {
  const coffee = await makeCoffee();
  console.log(coffee);
} catch (error) {
  console.log(`Sorry: ${error.message}`);
}
```

```text
Sorry: No more milk
```

## One after another, or at the same time?

You need a coffee **and** a toast. Each takes 100 milliseconds.

```js
function make(name) {
  return new Promise((resolve) => setTimeout(() => resolve(name), 100));
}

const start = Date.now();
const coffee = await make("coffee");
const toast = await make("toast");
console.log(coffee, toast);
console.log(Date.now() - start >= 190 ? "slow" : "fast");
```

```text
coffee toast
slow
```

You waited for the coffee and only **then** started the toast. In a kitchen, you would do both at once:

```js
function make(name) {
  return new Promise((resolve) => setTimeout(() => resolve(name), 100));
}

const start = Date.now();
const [coffee, toast] = await Promise.all([make("coffee"), make("toast")]);
console.log(coffee, toast);
console.log(Date.now() - start >= 190 ? "slow" : "fast");
```

```text
coffee toast
fast
```

`Promise.all` starts everything and waits until **all** are ready. If one of them fails, the whole thing fails. If you want the others in any case, use `Promise.allSettled`.

The rule: if the second one **needs the result** of the first one, wait one after another. If not, do them together.

## The older way: `.then`

In older code, you will see this:

```js
Promise.resolve("Latte")
  .then((coffee) => console.log(coffee))
  .catch((error) => console.log(error.message));
```

```text
Latte
```

`.then` means "when it is ready, do this". It is the same idea as `await`, only written differently. For new code, `await` is easier to read.

## In TypeScript

A promise has a type too. In angle brackets, it says **what will come out**:

```ts
async function getPrice(drink: string): Promise<number> {
  return drink === "Latte" ? 3.5 : 2;
}

const price = await getPrice("Latte");
console.log(price.toFixed(2));
```

```text
3.50
```

`Promise<number>` means: "a buzzer, and later you get a number". Because of `await`, `price` is a normal `number`.

And now TypeScript finds the forgotten `await`:

```ts
async function getPrice(): Promise<number> {
  return 3.5;
}

const total = getPrice() * 2; // error
```

```text
The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
```

"You cannot calculate with a buzzer." In JavaScript, you would get `NaN` and wonder why.

## Common mistakes

- **Forgetting `await`.**
- **`await` one after another** although the things do not need each other. Your page is slower than necessary.
- **`await` in `forEach`.** It does not wait. Use `for...of`, or `Promise.all` with `map`.
- **No `try` and `catch`.** Something on the internet *will* go wrong one day.

## Check yourself

1. What is a promise, in your own words?
2. You see `Promise { <pending> }` in the Console. What did you forget?
3. You load the weather and the news. Neither needs the other. How do you do it?
4. What does `Promise<string>` mean?

## Answers

1. A thing that says: "The result is not here yet, but it will come, or you will hear that something went wrong."
2. `await`.
3. With `Promise.all([...])`, so both start at the same time.
4. A promise that gives you a text when it is finished.
