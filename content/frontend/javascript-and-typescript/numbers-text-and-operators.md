---
title: Numbers, text and operators
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Now that you have values in boxes, you can do something with them: calculate, put texts together and compare.

## Think of kitchen tools

Flour and milk alone are not a cake. You need tools to mix, cut and weigh them. **Operators** such as `+`, `*` and `===` are the tools for your values.

## Calculating

```js
const price = 3.5;
const cups = 4;

console.log(price * cups);
console.log(10 - 3);
console.log(9 / 2);
console.log(9 % 2);
console.log(2 ** 3);
```

```text
14
7
4.5
1
8
```

`%` gives the **rest** of a division: 9 divided by 2 is 4, and 1 is left over. It is useful to find even numbers: if `number % 2` is 0, the number is even.

`2 ** 3` means 2 × 2 × 2.

To change a variable, there are short forms:

```js
let cups = 1;
cups += 2;
cups++;
console.log(cups);
```

```text
4
```

`cups += 2` means `cups = cups + 2`. `cups++` adds 1.

## A famous surprise: 0.1 + 0.2

```js
console.log(0.1 + 0.2);
```

```text
0.30000000000000004
```

This is not a mistake in JavaScript. A computer stores numbers in a way in which 0.1 has no exact form, just as you cannot write one third exactly as 0.33.

For **money**, count in **cents**. Whole numbers are exact:

```js
const priceInCents = 350;
const total = priceInCents * 3;
console.log(total / 100);
console.log((total / 100).toFixed(2));
```

```text
10.5
10.50
```

`toFixed(2)` shows two digits after the point. Careful: the result is a **text**.

## Text

The best way to build a text is with **backticks** `` ` ``. Inside, `${...}` puts a value into the text:

```js
const drink = "latte";
const cups = 2;
console.log(`You ordered ${cups} cups of ${drink}.`);
```

```text
You ordered 2 cups of latte.
```

This is called a **template literal**. It is easier to read than many `+` signs.

A text also brings its own tools with it:

```js
const drink = " Oat Latte ";
console.log(drink.trim());
console.log(drink.trim().length);
console.log(drink.toUpperCase());
console.log(drink.includes("Oat"));
console.log(drink.trim().replace("Oat", "Soy"));
```

```text
Oat Latte
9
 OAT LATTE 
true
Soy Latte
```

`trim` removes the spaces at the beginning and end. The text in `drink` itself never changes. You always get a **new** text.

## Careful with `+`

`+` has two jobs: it adds numbers, and it glues texts together. If **one** side is a text, it glues:

```js
console.log(2 + 3);
console.log("2" + 3);
console.log("2" * 3);
```

```text
5
23
6
```

Look at the second line! Everything that comes from a form field is a **text**. So first turn it into a number with `Number`:

```js
const fromForm = "2";
console.log(Number(fromForm) + 3);
```

```text
5
```

## Comparing

A comparison gives `true` or `false`:

```js
const age = 18;
console.log(age >= 18);
console.log(age === 20);
console.log(age !== 20);
```

```text
true
false
true
```

| Sign | Meaning |
| --- | --- |
| `===` | Is equal |
| `!==` | Is not equal |
| `>` and `<` | Bigger, smaller |
| `>=` and `<=` | Bigger or equal, smaller or equal |

**Always use three equal signs.** There is also `==`, but it changes the values before it compares, so `"5" == 5` is true. This hides mistakes.

And one `=` does not compare at all. It **puts** a value into a box.

## And, or, not

```js
const isOpen = true;
const hasMoney = false;

console.log(isOpen && hasMoney);
console.log(isOpen || hasMoney);
console.log(!isOpen);
```

```text
false
true
false
```

- `&&` is **and**: both must be true.
- `||` is **or**: one is enough.
- `!` is **not**: it turns the answer around.

## What does TypeScript add?

All of these operators work in the same way. But TypeScript watches the types and finds calculations that make no sense:

```ts
const drink = "latte";
const cups = 2;
console.log(drink * cups); // error
```

```text
The left-hand side of an arithmetic operation must be of type 'any', 'number', 'bigint' or an enum type.
```

It also finds comparisons that can never be true:

```ts
const cups: number = 2;
const answer: string = "2";
console.log(cups === answer); // error
```

```text
This comparison appears to be unintentional because the types 'number' and 'string' have no overlap.
```

In JavaScript this is simply `false`, and you search for an hour.

But look out: `"2" + 3` is allowed in TypeScript too, because gluing a number to a text is often what people want.

## Common mistakes

- **One `=` in a comparison.** It puts a value in and does not compare.
- **`==` and not `===`.**
- **Adding form values without `Number`.** `"2" + "3"` is `"23"`.
- **Money with decimals.** Count in cents.

## Check yourself

1. What is `"4" + 1`, and what is `Number("4") + 1`?
2. How do you find out whether a number is even?
3. Write the text `Hello Ali, you have 3 points` with the variables `name` and `points`.
4. Why is `===` better than `==`?

## Answers

1. `"41"` (a text) and `5` (a number).
2. `number % 2 === 0` is true for even numbers.
3. `` `Hello ${name}, you have ${points} points` ``.
4. `===` compares without changing anything. `==` changes the values first, and this hides mistakes.
