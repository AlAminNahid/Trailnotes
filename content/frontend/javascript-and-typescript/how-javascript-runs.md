---
title: 'How JavaScript runs: the event loop'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Why does a page freeze? Why does `setTimeout(..., 0)` not run at once? To understand this, you have to look behind the scenes once. This is the same for JavaScript and TypeScript, because when the program runs, the types are gone.

## Think of one cook

A small kitchen has **only one cook**. The cook can do only one thing at a time. On the wall hangs a row of **order slips**. The rule is:

1. Finish what you are doing.
2. Then take the next slip.
3. And so on, for ever.

JavaScript is this one cook. The row of slips is called the **queue**, and the "take the next one" is called the **event loop**.

What needs time is not done by the cook. The oven (the browser) does it: waiting, loading, listening for clicks. When the oven is ready, it hangs up a new slip.

## Nothing pushes in

```js
console.log("A");

setTimeout(() => console.log("B"), 0);

console.log("C");
```

```text
A
C
B
```

Zero milliseconds, and still B comes last! `setTimeout` only hangs up a slip. The cook first finishes the current work (A and C), and only then looks at the row.

So the number in `setTimeout` means "**at the earliest** after this time", and not "exactly then".

## Promises have a fast lane

There are two rows of slips: a normal one and a **fast lane** for promises.

```js
console.log("1");

setTimeout(() => console.log("4"), 0);

Promise.resolve().then(() => console.log("3"));

console.log("2");
```

```text
1
2
3
4
```

The order is always:

1. the current code, to the end,
2. everything in the fast lane (promises, everything after an `await`),
3. **one** slip from the normal row (timers, clicks),
4. then again the fast lane, and so on.

You do not need to know this by heart for your daily work. But if the order surprises you one day, come back here.

## What does `await` do?

```js
async function order() {
  console.log("1. I order");
  await null;
  console.log("3. I continue");
}

order();
console.log("2. The others go on");
```

```text
1. I order
2. The others go on
3. I continue
```

At `await`, the function steps aside and lets the others go first. The rest of it goes into the fast lane. **The whole program does not wait. Only this one function does.**

## Why does a page freeze?

If the cook has to peel 10,000 potatoes, everybody else waits. Nobody gets even a glass of water.

```js
function peelPotatoes() {
  const end = Date.now() + 200;
  while (Date.now() < end) {
    // very hard work for 200 milliseconds
  }
}

const start = Date.now();
setTimeout(() => {
  const waited = Date.now() - start;
  console.log(waited >= 200 ? "The click had to wait" : "The click was quick");
}, 10);

peelPotatoes();
```

```text
The click had to wait
```

The timer wanted to run after 10 milliseconds. But the cook was busy for 200. In a browser, during this time **nothing** works: no click, no scrolling by your code, no animation from JavaScript.

`async` does not help here! It helps with **waiting**, but not with **working**. For really hard work, there are these ways:

- **Do less.** Do you really have to show 10,000 lines at once?
- **Break it into parts,** and let others go first in between, for example with `await new Promise((r) => setTimeout(r))`.
- **Get a second cook.** This is called a **Web Worker**. It works in the background and sends the result.

## Does it have to be exact?

As a rule of thumb: everything above 50 milliseconds without a break can be felt. In DevTools, the tab **Performance** shows you such long pieces of work in red.

## What does TypeScript add?

Nothing at all while the program runs. The types do not make it faster or slower. But TypeScript helps you **before**: it finds many places where you have forgotten an `await`, as you have seen in *Promises, async and await*.

A small example: an `if` with a promise is always "yes", because a buzzer is not nothing. TypeScript notices it:

```ts
async function isOpen(): Promise<boolean> {
  return false;
}

if (isOpen()) { // error
  console.log("Come in!");
}
```

```text
This condition will always return true since this 'Promise<boolean>' is always defined.
```

In JavaScript, your shop would be open for ever.

## Common mistakes

- **Thinking that `setTimeout(..., 0)` runs at once.**
- **Thinking that `async` makes slow code fast.** It only makes waiting comfortable.
- **Endless loops.** The cook never comes back, and the page is dead.

## Check yourself

1. How many things can JavaScript do at the same time?
2. In which order do these appear: `console.log("a"); setTimeout(() => console.log("b"), 0); console.log("c");`?
3. What does the rest of the program do while a function waits with `await`?
4. A calculation takes three seconds, and the page freezes. Does `async` help?

## Answers

1. One. The waiting is done by the browser or by Node.js.
2. `a`, `c`, `b`.
3. It goes on normally. Only this one function waits.
4. No. The work must become less, be broken into parts, or go into a Web Worker.
