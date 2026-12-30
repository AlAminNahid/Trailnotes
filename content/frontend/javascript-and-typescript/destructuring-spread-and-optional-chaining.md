---
title: 'Destructuring, spread and ?.'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Modern JavaScript has some short forms that look strange at first: `{ name }`, `...`, `?.` and `??`. You will see them on every page of code. None of them is difficult. They only save you typing.

## Think of unpacking a bag

You come home from shopping. You could carry the bag around and look into it each time you need something. Or you **unpack** it once and put the bread, the milk and the apples on the table. This unpacking is called **destructuring**.

## Unpacking an object

```js
const coffee = { name: "Latte", price: 3.5, size: "large" };

const { name, price } = coffee;

console.log(name);
console.log(price);
```

```text
Latte
3.5
```

This is the same as:

```js
const coffee = { name: "Latte", price: 3.5 };
const name = coffee.name;
const price = coffee.price;
console.log(name, price);
```

```text
Latte 3.5
```

You can also give a new name or a value for "if it is missing":

```js
const coffee = { name: "Latte" };

const { name: drink, size = "medium" } = coffee;

console.log(drink, size);
```

```text
Latte medium
```

### In the brackets of a function

This is where you will see it most, especially in React later:

```js
function show({ name, price }) {
  return `${name} costs ${price}`;
}

console.log(show({ name: "Tea", price: 2 }));
```

```text
Tea costs 2
```

## Unpacking a list

With a list, the **position** counts:

```js
const [first, second] = ["Espresso", "Latte", "Tea"];
console.log(first, second);
```

```text
Espresso Latte
```

## Three dots: "all the rest" and "everything from"

The three dots `...` have two jobs. The place decides which one.

**On the left side, they collect the rest:**

```js
const [winner, ...others] = ["Mina", "Ali", "Sara"];
console.log(winner);
console.log(others);
```

```text
Mina
[ 'Ali', 'Sara' ]
```

**On the right side, they pour everything out.** This is called **spread**:

```js
const hot = ["Latte", "Tea"];
const cold = ["Cold brew"];

const all = [...hot, ...cold, "Water"];
console.log(all);

const latte = { name: "Latte", price: 3.5 };
const cheaper = { ...latte, price: 3 };
console.log(cheaper);
```

```text
[ 'Latte', 'Tea', 'Cold brew', 'Water' ]
{ name: 'Latte', price: 3 }
```

With objects, **the last one wins**. So `price: 3` must stand **after** `...latte`.

## `?.`: ask politely

You want the city of a guest, but not every guest has an address:

```js
const guest = { name: "Ali" };
console.log(guest.address.city);
```

```text
TypeError: Cannot read properties of undefined (reading 'city')
```

With a question mark, JavaScript asks first:

```js
const guest = { name: "Ali" };
console.log(guest.address?.city);
```

```text
undefined
```

`?.` means: "If there is an address, give me the city. If not, stop here and give me `undefined`." The program goes on.

## `??`: the value for "nothing there"

```js
const guest = { name: "Ali" };
const city = guest.address?.city ?? "unknown";
console.log(city);
```

```text
unknown
```

`??` means: "If the left side is `null` or `undefined`, take the right side."

### `??` or `||`?

In older code, you see `||` for the same job. There is one important difference:

```js
const cupsInStock = 0;

console.log(cupsInStock || 10);
console.log(cupsInStock ?? 10);
```

```text
10
0
```

`||` thinks that 0 is "nothing" and takes 10. That is wrong here. `??` only reacts to `null` and `undefined`. So use `??` for default values.

## In TypeScript

All of these forms work in the same way. For a function that unpacks an object, the type stands **after** the curly brackets:

```ts
type Coffee = { name: string; price: number; size?: string };

function show({ name, price, size = "medium" }: Coffee): string {
  return `${name} (${size}) costs ${price}`;
}

console.log(show({ name: "Tea", price: 2 }));
```

```text
Tea (medium) costs 2
```

A common mistake is to write the type **inside** the brackets:

```ts
function show({ name: string }) { // error
  return string;
}
```

```text
Binding element 'string' implicitly has an 'any' type.
```

This does not mean "name is a text". It means "unpack `name` and call it `string`"!

TypeScript also reminds you where you need `?.`:

```ts
type Guest = { name: string; address?: { city: string } };

function city(guest: Guest): string {
  return guest.address.city; // error
}
```

```text
'guest.address' is possibly 'undefined'.
```

With `?.` and `??`, everything is fine:

```ts
type Guest = { name: string; address?: { city: string } };

function city(guest: Guest): string {
  return guest.address?.city ?? "unknown";
}

console.log(city({ name: "Ali" }));
```

```text
unknown
```

## Do not write `?.` everywhere

`a?.b?.c?.d` looks safe, but it can hide a real mistake. If every guest **must** have a name, then a missing name is a bug, and you want to notice it. Use `?.` only where something may really be missing.

## Common mistakes

- **The wrong order when you copy.** `{ price: 3, ...latte }` keeps the old price.
- **`||` for numbers or texts** where 0 or an empty text is allowed.
- **Types inside the curly brackets.**
- **Believing that `...` copies deeply.** Objects inside are still shared.

## Check yourself

1. Unpack `title` and `pages` from an object `book`.
2. Make a new list from `list` with `"New"` at the beginning.
3. What does `user?.phone ?? "no phone"` do?
4. What do `0 || 5` and `0 ?? 5` give you?

## Answers

1. `const { title, pages } = book;`
2. `["New", ...list]`
3. If there is a user with a phone, you get the phone. Otherwise you get the text "no phone".
4. `5` and `0`.
