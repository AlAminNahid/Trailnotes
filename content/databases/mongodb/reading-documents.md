---
title: Reading documents
reviewed: 2027-01-01
reviewEveryMonths: 6
---

With `find`, you look for documents. You do not write a sentence as in SQL, but give an **object that describes what you are looking for**.

Load the practice data from *Setting up MongoDB*, so that you get the same results.

## Think of a wanted poster

"Wanted: category *coffee*, price under 3." You describe it, and everybody who matches comes forward.

## Everything that matches

```js
db.drinks.find({ category: "coffee" }, { name: 1, price: 1 })
```

```text
[
  { _id: 1, name: 'Espresso', price: 2 },
  { _id: 2, name: 'Latte', price: 3.5 },
  { _id: 3, name: 'Iced latte', price: 3.9 }
]
```

- **The first object** is the filter. In SQL: `WHERE category = 'coffee'`.
- **The second object** says which fields you want (`1` = yes). In SQL: `SELECT name, price`.
- `_id` always comes along. With `_id: 0`, you leave it out.

`find({})` gives you everything. `findOne(…)` gives you the first one, or `null`.

## Comparing: operators with a `$`

```js
db.drinks.find({ price: { $lt: 3 } }, { _id: 0, name: 1, price: 1 })
```

```text
[ { name: 'Espresso', price: 2 }, { name: 'Green tea', price: 2.8 } ]
```

| Operator | Meaning | In SQL |
| --- | --- | --- |
| `$lt`, `$lte` | less than, or equal | `<`, `<=` |
| `$gt`, `$gte` | greater than, or equal | `>`, `>=` |
| `$ne` | not equal | `<>` |
| `$in` | one of these | `IN` |

## Several conditions

Several fields in one object mean **and**:

```js
db.drinks.find({ category: "coffee", price: { $gte: 3, $lt: 3.8 } }, { _id: 0, name: 1 })
```

```text
[ { name: 'Latte' } ]
```

For **or**, take `$or` with a list:

```js
db.drinks.find(
  { $or: [{ category: "tea" }, { stock: 0 }] },
  { _id: 0, name: 1, stock: 1 },
)
```

```text
[ { name: 'Green tea', stock: 60 }, { name: 'Lemonade', stock: 0 } ]
```

## Looking into lists

Now it becomes convenient. `tags` is a list, and you ask as if it were a single value:

```js
db.drinks.find({ tags: "milk" }, { _id: 0, name: 1, tags: 1 })
```

```text
[
  { name: 'Latte', tags: [ 'hot', 'milk' ] },
  { name: 'Iced latte', tags: [ 'cold', 'milk' ] }
]
```

It means: "the list **contains** milk". For "both of them", take `$all`:

```js
db.drinks.find({ tags: { $all: ["cold", "milk"] } }, { _id: 0, name: 1 })
```

```text
[ { name: 'Iced latte' } ]
```

## Looking into objects

Write the way with a **dot**, in quotation marks:

```js
db.drinks.find({ "nutrition.sugar": { $lt: 13 } }, { _id: 0, name: 1, "nutrition.sugar": 1 })
```

```text
[ { name: 'Iced latte', nutrition: { sugar: 12 } } ]
```

The espresso has no `nutrition`. So it does not appear, and there is no error.

## A list of objects: the trap

"In which orders did an espresso cost 3 euros or more?" The first attempt:

```js
db.orders.find({ "items.drink": "Espresso", "items.price": { $gte: 3 } }, { items: 1 })
```

```text
[
  {
    _id: 101,
    items: [
      { drink: 'Latte', quantity: 1, price: 3.5 },
      { drink: 'Espresso', quantity: 1, price: 2 }
    ]
  }
]
```

Order 101 appears, but the espresso cost only 2 euros! The conditions apply to the *whole* list: **one** item is an espresso, and **another** one costs at least 3 euros. If both must be true for the **same** item, you need `$elemMatch`:

```js
db.orders.find({ items: { $elemMatch: { drink: "Espresso", price: { $gte: 3 } } } }).toArray()
```

```text
[]
```

An empty list. That is the right answer.

## Sorting and limiting

```js
db.drinks.find({}, { _id: 0, name: 1, price: 1 }).sort({ price: -1 }).limit(2)
```

```text
[ { name: 'Iced latte', price: 3.9 }, { name: 'Latte', price: 3.5 } ]
```

`1` is ascending, and `-1` is descending. `skip(20)` jumps over the first ones. As with `OFFSET`, it is slow with big numbers.

## Counting

```js
db.drinks.countDocuments({ category: "coffee" })
```

```text
3
```

## Is the field there at all?

```js
db.drinks.find({ nutrition: { $exists: false } }, { _id: 0, name: 1 })
```

```text
[ { name: 'Espresso' }, { name: 'Green tea' } ]
```

This is a question that does not exist in a table. Here you often need it.

## Common mistakes

- **`{ price: < 3 }`.** That is not JavaScript. It is `{ price: { $lt: 3 } }`.
- **`{ nutrition.sugar: 12 }` without quotation marks.** This is a syntax error.
- **Searching for `{ nutrition: { sugar: 12 } }`.** This looks for an object that is **exactly** like this and has no other fields. Take the way with the dot.
- **Forgetting `$elemMatch`.**
- **Searching for `"3"` if a number is stored.** Text and number are different.

## Check yourself

1. How do you find all drinks over 3 euros?
2. How do you find all drinks with the tag "cold"?
3. When do you need `$elemMatch`?
4. What does `.sort({ price: -1 })` do?

## Answers

1. `db.drinks.find({ price: { $gt: 3 } })`
2. `db.drinks.find({ tags: "cold" })`
3. When several conditions must be true for the same object in a list.
4. It sorts by price, the most expensive one first.
