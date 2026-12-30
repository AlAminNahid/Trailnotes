---
title: Arrays
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **array** is a list. It holds many values in one variable: all drinks, all prices, all guests.

## Think of a train

A train has coaches in a row. Each coach has a number, and you can add one at the end or take one off. The first coach has the number **0**, because computers start to count at 0.

```text
 position:     0           1          2
          [ Espresso ][  Latte  ][   Tea   ]
```

## In JavaScript

```js
const drinks = ["Espresso", "Latte", "Tea"];

console.log(drinks[0]);
console.log(drinks.length);
console.log(drinks.at(-1));
console.log(drinks[10]);
```

```text
Espresso
3
Tea
undefined
```

- `drinks[0]` is the **first** one.
- `length` is how many there are.
- `at(-1)` is the **last** one.
- If a position does not exist, you get `undefined` and **no error**. Keep this in mind.

## Adding and removing

```js
const cart = ["Latte"];

cart.push("Tea");
cart.push("Cookie");
console.log(cart);

const last = cart.pop();
console.log(last);
console.log(cart);
```

```text
[ 'Latte', 'Tea', 'Cookie' ]
Cookie
[ 'Latte', 'Tea' ]
```

`push` adds something at the end. `pop` takes the last one away and gives it to you.

Wait: `cart` is a `const`, and we still changed it? Yes. `const` says that the **box** always holds the same train. It does not say that nobody may add a coach.

## Is it in the list?

```js
const drinks = ["Espresso", "Latte", "Tea"];

console.log(drinks.includes("Tea"));
console.log(drinks.indexOf("Latte"));
console.log(drinks.indexOf("Cola"));
```

```text
true
1
-1
```

`indexOf` gives the position. `-1` means "not found".

## Cutting, joining and sorting

```js
const drinks = ["Tea", "Latte", "Espresso"];

console.log(drinks.slice(0, 2));
console.log(drinks.join(", "));
console.log(drinks.toSorted());
console.log(drinks);
```

```text
[ 'Tea', 'Latte' ]
Tea, Latte, Espresso
[ 'Espresso', 'Latte', 'Tea' ]
[ 'Tea', 'Latte', 'Espresso' ]
```

- `slice(0, 2)` takes from position 0 up to **but not including** position 2.
- `join` makes one text.
- `toSorted` gives a **new**, sorted list. The old one stays as it was.

There is also the older `sort`, which changes the list itself. This often surprises people, so `toSorted` is the better choice.

### Sorting numbers

```js
const prices = [10, 9, 100];

console.log(prices.toSorted());
console.log(prices.toSorted((a, b) => a - b));
```

```text
[ 10, 100, 9 ]
[ 9, 10, 100 ]
```

The first result looks wrong! Without a rule, JavaScript sorts numbers **like words**, and "100" comes before "9". The small function `(a, b) => a - b` is the rule "small numbers first". With `b - a`, the big ones come first.

## Copying: a trap

```js
const mine = ["Latte"];
const yours = mine;

yours.push("Tea");
console.log(mine);
```

```text
[ 'Latte', 'Tea' ]
```

We added tea to `yours`, and it is in `mine` too! `const yours = mine` does not copy the train. Both names now point to the **same** train.

For a real copy, use three dots:

```js
const mine = ["Latte"];
const yours = [...mine];

yours.push("Tea");
console.log(mine);
console.log(yours);
```

```text
[ 'Latte' ]
[ 'Latte', 'Tea' ]
```

## In TypeScript

The type of a list is the type of **one thing**, followed by `[]`:

```ts
const drinks: string[] = ["Espresso", "Latte"];
const prices: number[] = [2, 3.5];

console.log(drinks.length, prices.length);
```

```text
2 2
```

Now nothing wrong can get in:

```ts
const prices: number[] = [2, 3.5];
prices.push("free"); // error
```

```text
Argument of type 'string' is not assignable to parameter of type 'number'.
```

In JavaScript, `"free"` would be in the list, and your next sum would be wrong.

If you start with values, TypeScript finds the type by itself. For an **empty** list, write it down, because there is nothing to look at:

```ts
const cart: string[] = [];
cart.push("Latte");
console.log(cart);
```

```text
[ 'Latte' ]
```

You will also see `Array<string>`. It means the same as `string[]`.

### A list that nobody may change

```ts
const days: readonly string[] = ["Mon", "Tue"];
days.push("Wed"); // error
```

```text
Property 'push' does not exist on type 'readonly string[]'.
```

### A fixed pair: tuple

Sometimes a list has exactly two places with different kinds, such as a name and a price:

```ts
const item: [string, number] = ["Latte", 3.5];
console.log(`${item[0]} costs ${item[1]}`);
```

```text
Latte costs 3.5
```

This is called a **tuple**. TypeScript knows that the first place is a text and the second a number.

## Common mistakes

- **Starting at 1.** The first position is 0, and the last one is `length - 1`.
- **`const b = a`** and thinking that it is a copy.
- **Sorting numbers without a rule.**
- **Using a position that does not exist.** You get `undefined`. With its normal settings, TypeScript does **not** warn you about this.

## Check yourself

1. How do you get the last thing in a list?
2. What does `["a", "b", "c", "d"].slice(1, 3)` give you?
3. How do you make a real copy of a list?
4. Write the TypeScript type for a list of yes/no values.

## Answers

1. `list.at(-1)`, or `list[list.length - 1]`.
2. `["b", "c"]`. Position 3 is not included.
3. `[...list]`.
4. `boolean[]`.
