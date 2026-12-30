---
title: Functions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **function** is a piece of code with a name. You write it once and use it as often as you like.

## Think of a coffee machine

You press a button, you choose the size, and a coffee comes out. You do not have to know what happens inside. Every time you press the button, the same steps run.

- What you put in is called a **parameter** (the size).
- What comes out is the **return value** (the coffee).

## In JavaScript

```js
function makeCoffee(size) {
  return `One ${size} coffee`;
}

const cup = makeCoffee("large");
console.log(cup);
console.log(makeCoffee("small"));
```

```text
One large coffee
One small coffee
```

There are two steps, and beginners often mix them up:

1. **Define** it with `function ...`. Nothing happens yet. You are only building the machine.
2. **Call** it with `makeCoffee("large")`. Now it runs.

### `return` is the way out

`return` gives the result back, and it **ends** the function. A function without `return` gives you `undefined`:

```js
function add(a, b) {
  a + b;
}

console.log(add(2, 3));
```

```text
undefined
```

The function calculated the sum and then threw it away. Showing something (`console.log`) and giving it back (`return`) are two different things.

### A value if nothing is given

```js
function makeCoffee(size = "medium") {
  return `One ${size} coffee`;
}

console.log(makeCoffee());
```

```text
One medium coffee
```

`"medium"` is the **default value**.

## The short form: arrow functions

```js
const double = (number) => number * 2;

console.log(double(4));
```

```text
8
```

`=>` looks like an arrow: "take `number` and make `number * 2` from it". If there is only one expression, you do not need curly brackets or `return`.

With curly brackets, you need `return` again:

```js
const total = (price, cups) => {
  const sum = price * cups;
  return sum;
};

console.log(total(3, 2));
```

```text
6
```

Both forms are fine. Many people take `function` for the big, important functions and arrows for small ones.

## A function as a gift for another function

You can give a function to another function, like any value. This sounds strange, but you will see it everywhere:

```js
function threeTimes(action) {
  action();
  action();
  action();
}

threeTimes(() => console.log("Beep!"));
```

```text
Beep!
Beep!
Beep!
```

A function that you hand over like this is called a **callback**: "call it back when you need it".

Look at the brackets. `action` is the **machine**, and `action()` **presses the button**.

## In TypeScript

Here, types help you most. You write the kind of each parameter, and the kind of the result after the brackets:

```ts
function total(price: number, cups: number): number {
  return price * cups;
}

console.log(total(3, 2));
```

```text
6
```

As an arrow function:

```ts
const total = (price: number, cups: number): number => price * cups;

console.log(total(3, 2));
```

```text
6
```

The type of a **parameter** must be there, because TypeScript cannot guess what others will put in:

```ts
function double(number) { // error
  return number * 2;
}
```

```text
Parameter 'number' implicitly has an 'any' type.
```

TypeScript finds the type of the **result** by itself. It is still good to write it for important functions. Then you see at once if you forget a `return`:

```ts
function add(a: number, b: number): number { // error
  a + b;
}
```

```text
A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value.
```

This is exactly the mistake from above, which JavaScript did not notice.

### Wrong number of values

```ts
function total(price: number, cups: number): number {
  return price * cups;
}

total(3); // error
```

```text
Expected 2 arguments, but got 1.
```

JavaScript would calculate `3 * undefined`, and you get `NaN`.

### May be left out: `?`

```ts
function greet(name: string, title?: string): string {
  if (title) return `Hello, ${title} ${name}`;
  return `Hello, ${name}`;
}

console.log(greet("Mina"));
console.log(greet("Rahman", "Dr"));
```

```text
Hello, Mina
Hello, Dr Rahman
```

The question mark says: "this one is optional".

### Two more types

- **`void`**: the function gives nothing back. It only does something, such as showing a message.
- **A function as a parameter** is written like an arrow: `action: () => void` means "a function that takes nothing and gives nothing back".

```ts
function twice(action: () => void): void {
  action();
  action();
}

twice(() => console.log("Beep!"));
```

```text
Beep!
Beep!
```

## Good functions

- They do **one** thing.
- Their name begins with a verb: `calculateTotal`, `sendMail`, `isOpen`.
- They are short. If you have to scroll, make two functions from it.

## Common mistakes

- **Forgetting `return`.** The result is `undefined`.
- **Forgetting the brackets.** `makeCoffee` is the machine, and `makeCoffee()` makes coffee.
- **Curly brackets without `return`** in an arrow function.
- **Too many parameters.** With more than three, it is better to pass one object.

## Check yourself

1. What is the difference between defining and calling a function?
2. Write an arrow function `square` that multiplies a number by itself. Once in JavaScript, once in TypeScript.
3. What does `: void` mean?
4. What does the question mark mean in `(name: string, age?: number)`?

## Answers

1. Defining builds the function. Calling runs it.
2. JavaScript: `const square = (n) => n * n;` TypeScript: `const square = (n: number): number => n * n;`
3. The function gives no value back.
4. `age` is optional. You may leave it out, and then it is `undefined`.
