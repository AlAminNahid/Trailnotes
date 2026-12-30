---
title: 'Describing data: type and interface'
reviewed: 2026-12-30
reviewEveryMonths: 12
---

In the last project, you wrote `type Item = { ... }`. This gives a **name** to a description. Then you can use it again and again. This note is about TypeScript only, because JavaScript has nothing like it.

## Think of a form

Every new guest of a hotel fills in the same form: name, date of birth, number of nights. The empty form says **which fields there are and what belongs into them**. A filled-in form is one real guest.

- A **type** is the empty form.
- An **object** is a filled-in form.

## The problem

Without a name, you repeat the same description everywhere:

```ts
function show(coffee: { name: string; price: number }): string {
  return `${coffee.name}: ${coffee.price}`;
}

function isCheap(coffee: { name: string; price: number }): boolean {
  return coffee.price < 3;
}

console.log(show({ name: "Tea", price: 2 }), isCheap({ name: "Tea", price: 2 }));
```

```text
Tea: 2 true
```

If a coffee gets a size one day, you have to change it in every place.

## `type`: give it a name

```ts
type Coffee = {
  name: string;
  price: number;
};

function show(coffee: Coffee): string {
  return `${coffee.name}: ${coffee.price}`;
}

const latte: Coffee = { name: "Latte", price: 3.5 };
console.log(show(latte));
```

```text
Latte: 3.5
```

Type names begin with a **capital letter**. So you see at once that `Coffee` is a description and `latte` is a real thing.

## Optional fields and fixed fields

```ts
type Coffee = {
  readonly id: number;
  name: string;
  note?: string;
};

const latte: Coffee = { id: 1, name: "Latte" };
latte.name = "Oat latte";
latte.id = 2; // error
```

```text
Cannot assign to 'id' because it is a read-only property.
```

- **`note?`**: this field may be missing.
- **`readonly id`**: set it once, and then never change it.

If a field is optional, TypeScript reminds you that it could be missing:

```ts
type Coffee = { name: string; note?: string };

function shout(coffee: Coffee): string {
  return coffee.note.toUpperCase(); // error
}
```

```text
'coffee.note' is possibly 'undefined'.
```

In JavaScript, this would stop your program on the day when the first coffee comes without a note.

## Types inside types

You can build big descriptions from small ones, like LEGO:

```ts
type Guest = { name: string; table: number };
type Item = { name: string; price: number };

type Order = {
  guest: Guest;
  items: Item[];
};

const order: Order = {
  guest: { name: "Ali", table: 4 },
  items: [{ name: "Latte", price: 3.5 }],
};

console.log(`${order.guest.name} ordered ${order.items.length} item`);
```

```text
Ali ordered 1 item
```

## `interface`: nearly the same thing

There is a second way to describe an object:

```ts
interface Coffee {
  name: string;
  price: number;
}

interface IcedCoffee extends Coffee {
  iceCubes: number;
}

const drink: IcedCoffee = { name: "Cold brew", price: 4, iceCubes: 5 };
console.log(drink.iceCubes);
```

```text
5
```

`extends` means: "everything from `Coffee`, and also this". With `type`, you do it with `&`:

```ts
type Coffee = { name: string; price: number };
type IcedCoffee = Coffee & { iceCubes: number };

const drink: IcedCoffee = { name: "Cold brew", price: 4, iceCubes: 5 };
console.log(drink.name);
```

```text
Cold brew
```

## Which one should I use?

For objects, both work well. The differences are small:

| | `type` | `interface` |
| --- | --- | --- |
| Describe an object | Yes | Yes |
| Extend it | With `&` | With `extends` |
| "This **or** that" (next note) | Yes | No |
| Give a name to a simple type, such as `type Cents = number` | Yes | No |

A simple rule: **take `type`**, because it can do everything. If your team uses `interface` for objects, do the same. It is more important that everybody does it the same way.

## The shape counts, not the name

TypeScript does not ask "are you called Coffee?". It only looks whether the needed fields are there:

```ts
type Coffee = { name: string; price: number };

function show(coffee: Coffee): string {
  return `${coffee.name}: ${coffee.price}`;
}

const book = { name: "All about beans", price: 20, pages: 180 };
console.log(show(book));
```

```text
All about beans: 20
```

A book is not a coffee, but it has a name and a price. That is enough. People say: "If it looks like a duck and quacks like a duck, it is a duck."

## Types disappear

Remember: types are gone when the program runs. So you cannot ask `if (thing is Coffee)` while it runs. If data comes from outside, for example from the internet, a type is only a **promise**. You will see in later notes how to check it.

## Common mistakes

- **Mixing up the description and the value.** `type Coffee = { name: string }` creates no coffee.
- **A type for everything.** If a value stands right there, TypeScript sees its type.
- **A question mark on every field** to get rid of errors. Then you have to ask everywhere whether it is there. Only write it if the field can **really** be missing.

## Check yourself

1. Write a type `Book` with a title, a number of pages, and an optional rating.
2. What does `readonly` do?
3. You want to describe "a guest who also has a member number". `Guest` already exists. How do you do it?
4. Why can you not check a type while the program is running?

## Answers

1. `type Book = { title: string; pages: number; rating?: number };`
2. The field can be set once, when the object is created, and not changed later.
3. `type Member = Guest & { memberNumber: number };`, or with `interface Member extends Guest { ... }`.
4. All types are removed before the program runs.
