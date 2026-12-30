---
title: Saving data in the browser
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Reload the page, and your cart is empty. Everything in variables is gone. With `localStorage`, the browser can **remember** something until the next visit.

## Think of a sticky note on the fridge

You think of something and forget it again. So you write it on a note and put it on the fridge. Tomorrow it is still there. `localStorage` is such a fridge, and every website has its own.

## In JavaScript

```js
localStorage.setItem("name", "Mina");

const name = localStorage.getItem("name");
console.log(name);

localStorage.removeItem("name");
```

- `setItem(name, value)` puts up a note.
- `getItem(name)` reads it. If there is none, you get `null`.
- `removeItem(name)` takes it away.

You can see your notes in DevTools: **F12**, then the tab **Application** (in Firefox, **Storage**), then **Local Storage**.

## Only text fits on the note

`localStorage` can store **only text**. If you try it with an object, this happens:

```js
const cart = { drink: "Latte", cups: 2 };
console.log(String(cart));
```

```text
[object Object]
```

Your data is lost. So you first turn the object into a text. The format for this is called **JSON**:

```js
const cart = { drink: "Latte", cups: 2 };

const text = JSON.stringify(cart);
console.log(text);
console.log(typeof text);

const back = JSON.parse(text);
console.log(back.cups);
```

```text
{"drink":"Latte","cups":2}
string
2
```

- **`JSON.stringify`**: from an object to a text. (Pack it.)
- **`JSON.parse`**: from a text to an object. (Unpack it.)

JSON looks like a JavaScript object, but all names stand in quotation marks. It is not only for storing. Nearly all apps use it to talk to their backend.

## Together: remember the cart

```js
function save(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function load() {
  const text = localStorage.getItem("cart");
  if (text === null) return [];
  return JSON.parse(text);
}

save(["Latte", "Tea"]);
console.log(load());
```

On the first visit, there is no note yet. So `load` checks for `null` and gives back an empty list.

## In TypeScript

Here you meet an important limit. What is the type of `JSON.parse`?

```ts
const back = JSON.parse('{"drink":"Latte"}');
console.log(back.cups.toFixed(2));
```

This gives **no error** in the editor, but the program breaks! `JSON.parse` gives you **`any`**. TypeScript cannot know what is in a text.

You could write a type:

```ts
type Cart = { drink: string; cups: number };
const cart: Cart = JSON.parse('{"drink":"Latte"}');
console.log(cart.cups);
```

```text
undefined
```

TypeScript believes you, but it is not true: there are no `cups`. **A type on data from outside is only a wish.**

Perhaps you changed your app last week, and the visitor still has the old note. So check it **while the program runs**:

```ts
type Cart = { drink: string; cups: number };

function isCart(value: unknown): value is Cart {
  return (
    typeof value === "object" &&
    value !== null &&
    "drink" in value &&
    typeof value.drink === "string" &&
    "cups" in value &&
    typeof value.cups === "number"
  );
}

function read(text: string): Cart | null {
  try {
    const value: unknown = JSON.parse(text);
    return isCart(value) ? value : null;
  } catch {
    return null;
  }
}

console.log(read('{"drink":"Latte","cups":2}'));
console.log(read('{"drink":"Latte"}'));
console.log(read("broken"));
```

```text
{ drink: 'Latte', cups: 2 }
null
null
```

There are two new things:

- **`unknown`** is the honest type: "I do not know what this is". You must check before you use it.
- **`value is Cart`** says: "if this function answers yes, then it is a `Cart`". Such a function is called a **type guard**.

This is a lot of code for a small thing. For bigger data, people use a library such as **Zod**. You describe the shape once, and it does both: the check and the type.

## What does not belong there?

- **Passwords and secret keys.** Every script on your page can read `localStorage`.
- **Very big data.** There is room for about 5 MB.
- **Important data that exists only there.** If the visitor clears the browser or takes another device, it is gone. For that you need a backend.

There is also `sessionStorage`. It works in the same way, but it forgets everything when the tab is closed.

## Common mistakes

- **Storing an object without `JSON.stringify`.** You get `[object Object]`.
- **Not thinking of the first visit.** `getItem` then gives `null`.
- **Trusting the data.** The visitor can change it in DevTools at any time.

## Check yourself

1. Why do you need `JSON.stringify`?
2. What does `getItem` give you if there is nothing?
3. Why is `const cart: Cart = JSON.parse(text)` not really safe?
4. Does a password belong into `localStorage`?

## Answers

1. `localStorage` can store only text. `JSON.stringify` turns an object into a text.
2. `null`.
3. `JSON.parse` gives you `any`. TypeScript believes the type that you write, but nobody has checked the data.
4. No. Every script on the page could read it.
