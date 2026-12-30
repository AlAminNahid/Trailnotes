---
title: Objects
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A list is good for many things of the same kind. But a coffee has a name **and** a price **and** a size. An **object** keeps everything that belongs to one thing together.

## Think of an ID card

An ID card has fields: name, date of birth, city. Each field has a **label** and a **value**. You do not say "give me field number 2". You say "give me the city". An object works like this.

## In JavaScript

```js
const coffee = {
  name: "Latte",
  price: 3.5,
  hasMilk: true,
};

console.log(coffee.name);
console.log(coffee.price);
```

```text
Latte
3.5
```

`name`, `price` and `hasMilk` are called **properties**. You reach them with a dot.

You can change a value, add one and remove one:

```js
const coffee = { name: "Latte", price: 3.5 };

coffee.price = 4;
coffee.size = "large";
delete coffee.name;

console.log(coffee);
```

```text
{ price: 4, size: 'large' }
```

### When the name is in a variable

```js
const prices = { latte: 3.5, tea: 2 };
const drink = "tea";

console.log(prices[drink]);
console.log(prices.drink);
```

```text
2
undefined
```

With **square brackets**, JavaScript looks into the variable and finds "tea". With a dot, it looks for a property that is really called "drink".

### If something is missing

```js
const coffee = { name: "Latte" };
console.log(coffee.prise);
```

```text
undefined
```

We typed `prise` and not `price`. JavaScript does not complain. It says `undefined`, and the mistake shows up much later, somewhere else.

## Objects in objects, and lists of objects

Real data usually looks like this:

```js
const order = {
  guest: { name: "Ali", table: 4 },
  items: [
    { name: "Latte", price: 3.5 },
    { name: "Cookie", price: 2 },
  ],
};

console.log(order.guest.name);
console.log(order.items[1].name);

for (const item of order.items) {
  console.log(`${item.name}: ${item.price}`);
}
```

```text
Ali
Cookie
Latte: 3.5
Cookie: 2
```

Read it from left to right: "the order, its items, the second one, its name".

## Functions in objects

A function in an object is called a **method**:

```js
const shop = {
  name: "Bean & Cup",
  greet() {
    return `Welcome to ${this.name}!`;
  },
};

console.log(shop.greet());
```

```text
Welcome to Bean & Cup!
```

`this` means "the object in front of the dot", here `shop`. You have been using methods all the time: `drinks.push(...)` and `text.trim()` are methods.

## All names and all values

```js
const prices = { latte: 3.5, tea: 2 };

console.log(Object.keys(prices));
console.log(Object.values(prices));

for (const [name, price] of Object.entries(prices)) {
  console.log(`${name} costs ${price}`);
}
```

```text
[ 'latte', 'tea' ]
[ 3.5, 2 ]
latte costs 3.5
tea costs 2
```

## Copying

It is the same trap as with lists: `const b = a` does not copy. Use three dots:

```js
const latte = { name: "Latte", price: 3.5 };
const bigLatte = { ...latte, price: 4.5 };

console.log(latte.price);
console.log(bigLatte);
```

```text
3.5
{ name: 'Latte', price: 4.5 }
```

"Take everything from `latte`, but use another price." You will write this very often.

Good to know: the dots copy only the **first level**. An object inside the object is still shared. For a complete copy there is `structuredClone(order)`.

## In TypeScript

You can describe which fields an object has:

```ts
const coffee: { name: string; price: number } = {
  name: "Latte",
  price: 3.5,
};

console.log(coffee.name);
```

```text
Latte
```

If there is a value right away, you do not have to write it. TypeScript sees the fields. And now the typing mistake from above is found at once:

```ts
const coffee = { name: "Latte", price: 3.5 };
console.log(coffee.prise); // error
```

```text
Property 'prise' does not exist on type '{ name: string; price: number; }'. Did you mean 'price'?
```

It even knows what you wanted to write! For many people, this is the best reason to use TypeScript. Your editor also shows you all the fields as soon as you type the dot.

A forgotten field is found too:

```ts
const coffee: { name: string; price: number } = { name: "Latte" }; // error
```

```text
Property 'price' is missing in type '{ name: string; }' but required in type '{ name: string; price: number; }'.
```

The type in curly brackets gets long, and you would have to repeat it. In *Describing data: type and interface*, you will give it a name.

## List or object?

| You have | Use |
| --- | --- |
| Many things of the **same** kind, and the order matters | A list `[ ]` |
| **One** thing with several fields | An object `{ }` |
| Many things with several fields each | A list of objects |

## Common mistakes

- **`=` in an object.** Inside curly brackets, you write a colon: `{ price: 3 }`.
- **A dot when the name is in a variable.** Use `prices[drink]`.
- **Reading something from `undefined`.** `order.gest.name` stops the program, because `order.gest` does not exist.
- **Comparing two objects with `===`.** This is true only if it is the **same** object, not if the values are equal.

## Check yourself

1. Write an object for a book with a title and a number of pages, and print the title.
2. What do you get when you ask for a property that does not exist? And in TypeScript?
3. The name of a property is in the variable `field`. How do you read it from `book`?
4. Make a copy of `book` with 200 pages.

## Answers

1. `const book = { title: "Coffee", pages: 120 }; console.log(book.title);`
2. In JavaScript, `undefined`. TypeScript shows an error before you run it.
3. `book[field]`.
4. `const newBook = { ...book, pages: 200 };`
