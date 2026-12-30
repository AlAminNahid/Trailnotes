---
title: Classes and this
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Sometimes you need many objects of the same kind, each with the same abilities: ten guests, each with a card that collects points. A **class** is a building plan for such objects.

## Think of a cookie cutter

You have **one** cutter and make **many** cookies with it. All have the same shape, but one gets chocolate and the next one gets sugar.

- The **class** is the cutter.
- Each **object** is a cookie. It is also called an **instance**.

## In JavaScript

```js
class BonusCard {
  constructor(owner) {
    this.owner = owner;
    this.points = 0;
  }

  buy(cups) {
    this.points += cups;
  }

  describe() {
    return `${this.owner} has ${this.points} points`;
  }
}

const mina = new BonusCard("Mina");
const ali = new BonusCard("Ali");

mina.buy(3);
console.log(mina.describe());
console.log(ali.describe());
```

```text
Mina has 3 points
Ali has 0 points
```

- **`class BonusCard`** is the plan.
- **`constructor`** runs once, when a new card is made. It fills the fields.
- **`new BonusCard("Mina")`** makes a card.
- **`buy`** and **`describe`** are abilities that every card has.

## What is `this`?

`this` means: "the object with which I am being called". In `mina.buy(3)`, `this` is `mina`. In `ali.buy(3)`, it is `ali`.

A simple rule: **look at what stands in front of the dot.**

### The trap: `this` gets lost

```js
class BonusCard {
  constructor(owner) {
    this.owner = owner;
  }
  describe() {
    return `Card of ${this.owner}`;
  }
}

const mina = new BonusCard("Mina");
const describe = mina.describe;
console.log(describe());
```

```text
TypeError: Cannot read properties of undefined (reading 'owner')
```

We took the function away from the card. Now nothing stands in front of the dot, so `this` is `undefined`.

This happens often with events: `button.addEventListener("click", card.describe)`. The solution is a small arrow function around it:

```js
class BonusCard {
  constructor(owner) {
    this.owner = owner;
  }
  describe() {
    return `Card of ${this.owner}`;
  }
}

const mina = new BonusCard("Mina");
const describe = () => mina.describe();
console.log(describe());
```

```text
Card of Mina
```

Now there is a dot with something in front of it again.

## Private: `#`

At the moment, everybody can cheat: `mina.points = 1000`. With a `#`, a field becomes **private**. Only the class itself can reach it:

```js
class BonusCard {
  #points = 0;

  buy(cups) {
    if (cups < 1) throw new Error("At least one cup");
    this.#points += cups;
  }

  get points() {
    return this.#points;
  }
}

const card = new BonusCard();
card.buy(3);
console.log(card.points);
```

```text
3
```

`get points()` is a **getter**. From outside, it looks like a field, but you can only read it. Now the only way to get points is `buy`, and `buy` checks the number.

## Building on another class: `extends`

```js
class BonusCard {
  points = 0;
  buy(cups) {
    this.points += cups;
  }
}

class GoldCard extends BonusCard {
  buy(cups) {
    super.buy(cups * 2);
  }
}

const gold = new GoldCard();
gold.buy(3);
console.log(gold.points);
```

```text
6
```

A gold card can do everything that a normal card can. Only `buy` is different: it doubles the cups and then calls the old `buy` with `super`.

Use `extends` carefully. If many classes depend on each other, a small change can break many things. Often it is better to put one object **into** another.

## In TypeScript

You write down the fields and their types at the top:

```ts
class BonusCard {
  readonly owner: string;
  #points = 0;

  constructor(owner: string) {
    this.owner = owner;
  }

  buy(cups: number): void {
    this.#points += cups;
  }

  get points(): number {
    return this.#points;
  }
}

const card = new BonusCard("Mina");
card.buy(3);
console.log(card.owner, card.points);
```

```text
Mina 3
```

TypeScript finds a forgotten field:

```ts
class BonusCard {
  owner: string; // error
}
```

```text
Property 'owner' has no initializer and is not definitely assigned in the constructor.
```

"You promise an owner, but you never set one."

And it protects what is only for reading:

```ts
class BonusCard {
  #points = 0;
  get points(): number {
    return this.#points;
  }
}

const card = new BonusCard();
card.points = 1000; // error
```

```text
Cannot assign to 'points' because it is a read-only property.
```

### `private` or `#`?

In TypeScript code, you will also see the word `private`. The difference: `private` exists only for TypeScript and is gone when the program runs. `#` is real JavaScript and protects the field also while it runs. For new code, `#` is the safer choice.

A class is also a **type** at the same time. So you can write `function show(card: BonusCard)`.

## Do I need classes at all?

Less often than you think. In modern frontend code, you mostly see simple objects and functions. React, for example, hardly uses classes any more.

| Take a class when... | Take an object and functions when... |
| --- | --- |
| Many objects have their own state **and** abilities | You only have data |
| Something inside must be protected | You want to store it as JSON |
| A library asks for it | You are not sure |

But you must be able to **read** them, because many libraries and older projects use them, and also JavaScript itself: `new Date()`, `new Map()` and `new Error()` are classes.

## Common mistakes

- **Forgetting `new`.** Then you get an error.
- **Forgetting `this.`** Inside a class, `points` alone means a normal variable.
- **Giving a method away without a dot.** `this` gets lost.
- **A class for simple data.** `{ name: "Latte", price: 3 }` needs no class.

## Check yourself

1. What is the difference between a class and an object?
2. When does the `constructor` run?
3. Why does `const f = card.describe; f();` not work?
4. What does the `#` in front of a field mean?

## Answers

1. The class is the plan, and the object is the thing that was made from it.
2. Once for each new object, when you write `new`.
3. Nothing stands in front of the dot any more, so `this` is `undefined`.
4. The field is private. Only code inside the class can read and change it.
