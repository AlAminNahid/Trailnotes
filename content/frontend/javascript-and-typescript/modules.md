---
title: Splitting code into modules
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A program with 50 lines fits into one file. With 5000 lines, you will not find anything. So you split it into several files, called **modules**.

## Think of a tidy wardrobe

You do not throw all your clothes on one pile. You have a drawer for socks and one for T-shirts. When you need socks, you know where to go. Each file is a drawer with one kind of thing.

## In JavaScript: `export` and `import`

A file keeps everything to itself. With `export`, you allow others to use something:

```js
// money.js
export function format(cents) {
  return (cents / 100).toFixed(2);
}

export const currency = "EUR";
```

In another file, you fetch it with `import`:

```js
// main.js
import { format, currency } from "./money.js";

console.log(format(350), currency);
```

```text
3.50 EUR
```

Three things are important:

- **`./`** means "in the same folder". Without it, Node.js looks for an installed package.
- **The ending `.js`** must be there.
- **The names** in the curly brackets must be the same as in the other file.

If a name is already taken, give it a new one: `import { format as formatMoney } from "./money.js"`.

## One main thing: `default`

A file can also have one main thing:

```js
// greet.js
export default function greet(name) {
  return `Hello, ${name}!`;
}
```

```js
// app.js
import greet from "./greet.js";

console.log(greet("Mina"));
```

```text
Hello, Mina!
```

With `default`, there are **no curly brackets**, and you may choose any name. This is also the disadvantage: in one file it is called `greet`, and in the next one `hello`. Many teams therefore prefer the form **with** names.

## In the browser

Your page must say that the file is a module:

```html
<script type="module" src="main.js"></script>
```

There is one small trap: modules do not work if you open the page with a double click. You need a small server, such as Vite (see *Setting up Tailwind*, the steps are the same without the Tailwind parts).

## Using other people's code: npm

You do not have to write everything yourself. On [npm](https://www.npmjs.com), there are millions of free packages. You install one with:

```bash
npm install date-fns
```

and use it **without** `./`:

```js
import { format } from "date-fns";
```

Before you install something, ask: do I really need it? Is it still looked after? Each package is code from strangers that runs in your program.

## In TypeScript

It is the same. The files end with `.ts`:

```ts
// price.ts
export type Item = { name: string; cents: number };

export function sum(items: Item[]): number {
  return items.reduce((total, item) => total + item.cents, 0);
}
```

```ts
// shop.ts
import { sum, type Item } from "./price.ts";

const items: Item[] = [
  { name: "Latte", cents: 350 },
  { name: "Tea", cents: 200 },
];

console.log(sum(items));
```

```text
550
```

You can also export and import **types**. Write the word `type` in front of them. It says: "this is only a label, remove it before the program runs". If you forget it, Node.js looks for a real thing with the name `Item` and stops.

TypeScript checks across all files. If somebody renames a function in one file, you see an error in every file that uses it. In a big project, this is worth a lot.

**About the ending:** in our practice folder, we write `.ts` in the import. In projects with a tool such as Vite or Next.js, you usually write no ending at all: `from "./price"`.

## How do I split my code?

- **One file, one topic:** `money.ts`, `orders.ts`, `guests.ts`.
- **Things that change together stay together.**
- **Export only what others need.** The rest is your secret, and you can change it at any time.
- Do not make a file with the name `utils.ts` where everything goes that has no place. It becomes the pile on the chair.

## Older code: `require`

In older Node.js projects, you will see this:

```js
const fs = require("fs");
```

It is the old way of loading modules (**CommonJS**). It means the same as `import`. Use `import` for new code.

## Common mistakes

- **Forgetting `./`.** `from "money.js"` looks for a package.
- **Curly brackets with `default`,** or none with a normal export.
- **Two files import each other.** This can give you empty values. Put the shared part into a third file.
- **"Cannot use import statement outside a module".** The setting `"type": "module"` in `package.json` or `type="module"` in the HTML is missing.

## Check yourself

1. How do you make a function available for other files?
2. What is the difference between `from "./date.js"` and `from "date"`?
3. When do you write curly brackets in an import?
4. What does the word `type` mean in `import { type Item }`?

## Answers

1. With `export` in front of it.
2. The first one is your own file in the same folder. The second one is an installed package.
3. For everything that was exported with its name. Only the `default` export has none.
4. `Item` is only a type. It is removed before the program runs.
