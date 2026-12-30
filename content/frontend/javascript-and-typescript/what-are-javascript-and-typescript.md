---
title: 'What are JavaScript and TypeScript?'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**JavaScript** is the language that makes web pages *do* things. HTML says what is on the page, CSS says how it looks, and JavaScript reacts when you click, type or scroll.

**TypeScript** is JavaScript with one extra: you can write down **what kind of value** belongs in each place. This is called a **type**. The computer can then warn you about a mistake **before** you run the program.

## Think of labelled jars

Imagine a kitchen with many jars.

- **JavaScript:** the jars have no labels. You can put sugar, salt or rice into any of them. It is quick, but one day you put salt into your coffee.
- **TypeScript:** every jar has a label. If you try to put salt into the jar "sugar", somebody says "Stop!" before you do it.

The kitchen is the same, and the cooking is the same. The only difference is the labels.

## The same program in both

This function calculates the price of some coffees.

**JavaScript:**

```js
function total(price, count) {
  return price * count;
}

console.log(total(3, 2));
```

```text
6
```

**TypeScript:**

```ts
function total(price: number, count: number): number {
  return price * count;
}

console.log(total(3, 2));
```

```text
6
```

Look at the difference. `: number` is the label. It says: "only a number belongs here". Everything else is the same, and the result is the same too.

## What is it good for?

Now somebody makes a mistake and passes a **word** and not a number.

**JavaScript** says nothing. It runs, and the result is strange:

```js
function total(price, count) {
  return price * count;
}

console.log(total("three", 2));
```

```text
NaN
```

`NaN` means "not a number". Perhaps your customer now sees "Please pay NaN euros". You find the mistake only when it has already happened.

**TypeScript** stops you while you are still typing:

```ts
function total(price: number, count: number): number {
  return price * count;
}

console.log(total("three", 2)); // error
```

```text
Argument of type 'string' is not assignable to parameter of type 'number'.
```

In simple words: "You gave me a text, but I need a number." (`string` is the programmer's word for text.)

## Browsers understand only JavaScript

This is important: a browser **cannot** run TypeScript. Before your program goes to the visitors, a tool removes the types, and normal JavaScript is left:

```text
You write TypeScript  -->  the types are checked and removed  -->  the browser runs JavaScript
```

So the types are only for **you** and your tools while you work. They do not make the program faster or slower, and they are gone when it runs.

## Which one should I learn?

**Both, but not as two languages.** Nearly all of TypeScript *is* JavaScript. If you know JavaScript, you already know most of TypeScript.

So these notes teach them together. In each note you will see:

1. the idea,
2. how it looks **in JavaScript**,
3. what changes **in TypeScript**,
4. which mistake TypeScript finds for you.

If a topic is the same in both, the note says so and goes on.

## When do people use which?

| | JavaScript | TypeScript |
| --- | --- | --- |
| A small script or a quick test | Very good | Not necessary |
| A big app | Gets difficult | Very good |
| Several people work together | Mistakes happen easily | The types explain the code |
| Do you have to set something up? | No | A little |

Most new, bigger projects today use TypeScript. But a lot of JavaScript is out there, and you will meet both at work.

## Common mistakes

- **"TypeScript is a completely new language."** No. It is JavaScript with labels.
- **"JavaScript is the same as Java."** They are two different languages. Only the names are similar.
- **"With TypeScript there are no more bugs."** It finds many mistakes, but not all. If you write `price + count` when you wanted `price * count`, both are numbers, and TypeScript is happy.

## Check yourself

1. What does TypeScript add to JavaScript?
2. Can a browser run TypeScript directly?
3. What does `NaN` mean, and what does it usually tell you?
4. Name one mistake that TypeScript finds, and one that it does not find.

## Answers

1. Types: you write down what kind of value belongs in each place.
2. No. A tool removes the types first, and the browser runs the JavaScript that is left.
3. "Not a number". It usually means that somebody calculated with something that is not a number.
4. It finds a text where a number is needed. It does not find a wrong calculation, such as `+` where you need `*`.
