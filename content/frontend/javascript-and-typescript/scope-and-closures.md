---
title: Scope and closures
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Where can you use a variable? And why does a function sometimes "remember" things? Both questions belong together. The second one sounds like magic, but it is not.

## Think of rooms in a house

You are in the kitchen. You see what is in the kitchen, and through the open door you also see the hall. But from the hall, you cannot look into the closed cupboard in the kitchen.

Every pair of curly brackets `{ }` is a room. **From inside you can look out, but from outside you cannot look in.** The area in which a variable can be seen is called its **scope**.

## Scope in JavaScript

```js
const shop = "Bean & Cup";

function greet() {
  const text = `Welcome to ${shop}`;
  console.log(text);
}

greet();
console.log(typeof text);
```

```text
Welcome to Bean & Cup
undefined
```

Inside `greet`, you can see `shop`, because it is outside. But outside, `text` does not exist.

It is the same with `if` and loops:

```js
for (let i = 0; i < 2; i++) {
  const cup = `Cup ${i}`;
  console.log(cup);
}
console.log(cup);
```

```text
ReferenceError: cup is not defined
```

This is good! Each part of your program has its own small variables, and they do not disturb each other.

If a name exists inside and outside, the **nearest** one wins:

```js
const drink = "Tea";

function order() {
  const drink = "Latte";
  return drink;
}

console.log(order(), drink);
```

```text
Latte Tea
```

## Closures: functions with a backpack

Look at this function. It gives back **another function**:

```js
function createCounter() {
  let count = 0;

  return () => {
    count++;
    return count;
  };
}

const next = createCounter();
console.log(next());
console.log(next());
console.log(next());
```

```text
1
2
3
```

Wait: `createCounter` finished long ago. Why does `count` still exist?

Imagine that the inner function has a **backpack**. When it is created, it packs everything that it can see and needs, here `count`. Then it goes out into the world, and the backpack comes along. Such a function with a backpack is called a **closure**.

Each new counter gets **its own** backpack:

```js
function createCounter() {
  let count = 0;
  return () => ++count;
}

const guests = createCounter();
const cups = createCounter();

guests();
guests();
console.log(guests(), cups());
```

```text
3 1
```

And nobody can reach `count` from outside. It is protected.

## Where do you meet closures?

All the time! You have already used many:

```js
function remind(name) {
  setTimeout(() => {
    console.log(`${name}, your coffee is ready`);
  }, 50);
}

remind("Mina");
remind("Ali");
```

```text
Mina, your coffee is ready
Ali, your coffee is ready
```

When the timer rings, `remind` has long finished. But the inner function has the right `name` in its backpack.

Every `addEventListener` with a function that uses variables from outside is a closure too.

### A useful example: do something only once

```js
function once(action) {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    action();
  };
}

const pay = once(() => console.log("You paid 3.50"));

pay();
pay();
```

```text
You paid 3.50
```

Even if somebody clicks twice, they pay only once.

## The backpack holds the variable, not a photo

```js
let price = 3;
const show = () => console.log(price);

price = 5;
show();
```

```text
5
```

The function did not take a photo of the number 3. It has the **box** in its backpack, and in the meantime there is a 5 in it.

## In TypeScript

Scope and closures are exactly the same. You only describe the function that comes out:

```ts
function createCounter(start: number): () => number {
  let count = start;
  return () => ++count;
}

const next = createCounter(10);
console.log(next());
```

```text
11
```

`() => number` means: "a function that takes nothing and gives back a number".

TypeScript also finds variables that are not visible in this place:

```ts
function greet(): void {
  const text = "Hello";
}

console.log(text); // error
```

```text
Cannot find name 'text'. Did you mean 'Text'?
```

(`Text` is something built into the browser. The guess does not help here, but the first sentence does.) In JavaScript, you would see this only when the line runs.

## Common mistakes

- **Making everything global.** If all variables stand at the top, every part of the program can change them. Keep a variable in the smallest possible room.
- **A variable from inside is needed outside.** Give it back with `return`.
- **Creating the counter anew each time:** `createCounter()()` always gives 1, because each time there is a new backpack.

## Check yourself

1. Can you use a variable from an `if` block after the block?
2. What is a closure, in your own words?
3. You create two counters and call the first one three times. What does the second one say at its first call?
4. Why can nobody set `count` to 100 from outside?

## Answers

1. No. It exists only inside the curly brackets.
2. A function that carries along the variables from the place where it was created.
3. `1`. Each counter has its own `count`.
4. `count` lives inside `createCounter`. From outside, you only have the function, and it can only add 1.
