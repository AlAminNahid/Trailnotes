---
title: 'Aggregation: calculating step by step'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

`find` looks for documents. If you want to group, add up or reshape them, you need the **aggregation pipeline**. This is the `GROUP BY` of MongoDB, and more.

## Think of an assembly line

At the front, documents go onto the belt. At the first station, somebody takes out the bad ones. At the second one, they are sorted into boxes. At the third one, somebody counts. Each station gets what the one before passes on.

## The most important stations

| Station | What does it do? | In SQL |
| --- | --- | --- |
| `$match` | Lets only matching ones through | `WHERE` |
| `$group` | Makes piles and calculates | `GROUP BY` |
| `$sort` | Sorts | `ORDER BY` |
| `$limit` | Only the first ones | `LIMIT` |
| `$project` | Chooses and calculates fields | `SELECT` |
| `$unwind` | Makes one document per list entry | (no direct word) |
| `$lookup` | Adds from another collection | `LEFT JOIN` |

## Drinks per category

```js
db.drinks.aggregate([
  { $group: { _id: "$category", drinks: { $sum: 1 }, average: { $avg: "$price" } } },
  { $sort: { _id: 1 } },
])
```

```text
[
  { _id: 'coffee', drinks: 3, average: 3.1333333333333333 },
  { _id: 'cold drinks', drinks: 1, average: 3.2 },
  { _id: 'tea', drinks: 1, average: 2.8 }
]
```

- **`_id`** in `$group` says **by what** the piles are made. This has nothing to do with the id of the documents. The name is confusing, but you get used to it.
- **`"$category"`** with a dollar sign means: "the *value* of this field". Without the dollar, it would be the word itself.
- **`{ $sum: 1 }`** adds 1 for each document, so it counts.

## Unpacking lists: `$unwind`

Which drinks sell best? The items are inside a list. First they must come out:

```js
db.orders.aggregate([
  { $match: { _id: 101 } },
  { $unwind: "$items" },
  { $project: { customer: 1, "items.drink": 1 } },
])
```

```text
[
  { _id: 101, customer: 'Mina', items: { drink: 'Latte' } },
  { _id: 101, customer: 'Mina', items: { drink: 'Espresso' } }
]
```

One order with two items became **two** documents. Now you can group them.

## The whole line

Turnover per drink, only paid orders:

```js
db.orders.aggregate([
  { $match: { status: "paid" } },
  { $unwind: "$items" },
  {
    $group: {
      _id: "$items.drink",
      cups: { $sum: "$items.quantity" },
      turnover: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
    },
  },
  { $sort: { turnover: -1 } },
  { $limit: 3 },
  { $project: { _id: 0, drink: "$_id", cups: 1, turnover: { $round: ["$turnover", 2] } } },
])
```

```text
[
  { cups: 3, drink: 'Latte', turnover: 10.5 },
  { cups: 2, drink: 'Iced latte', turnover: 7.8 },
  { cups: 1, drink: 'Espresso', turnover: 2 }
]
```

Read it from top to bottom, station by station:

1. Only paid orders.
2. Each item becomes its own document.
3. One pile per drink. Add up cups and money.
4. The biggest turnover first.
5. Only three.
6. A nicer form for the result.

**How to find a mistake:** delete all stations except the first one, and look at the result. Then add one after the other.

## By day

```js
db.orders.aggregate([
  { $match: { status: "paid" } },
  {
    $group: {
      _id: { $dateToString: { date: "$at", format: "%Y-%m-%d", timezone: "Europe/Berlin" } },
      orders: { $sum: 1 },
    },
  },
  { $sort: { _id: 1 } },
])
```

```text
[ { _id: '2027-01-04', orders: 2 }, { _id: '2027-01-05', orders: 1 } ]
```

MongoDB always stores dates in world time. With `timezone`, you say in which country the day begins.

## Several answers at once: `$facet`

A shop shows the results, their number and the filters at the side. With `$facet`, that is one single query:

```js
db.drinks.aggregate([
  { $match: { stock: { $gt: 0 } } },
  {
    $facet: {
      cheapest: [{ $sort: { price: 1 } }, { $limit: 2 }, { $project: { _id: 0, name: 1 } }],
      tags: [{ $unwind: "$tags" }, { $sortByCount: "$tags" }, { $limit: 2 }],
      total: [{ $count: "n" }],
    },
  },
])
```

```text
[
  {
    cheapest: [ { name: 'Espresso' }, { name: 'Green tea' } ],
    tags: [ { _id: 'hot', count: 3 }, { _id: 'milk', count: 2 } ],
    total: [ { n: 4 } ]
  }
]
```

## `$match` as early as possible

The first station decides about the speed. If `$match` is at the front, it can use an **index**, and only a few documents go onto the belt. If it is at the end, everything has been calculated for nothing.

## Common mistakes

- **Forgetting the dollar sign:** `_id: "category"` puts everything onto **one** pile.
- **`$match` at the end.**
- **`$unwind` and then counting orders.** After it, one order is there several times.
- **Computing everything in JavaScript.** Then you load a million documents into your app.

## Check yourself

1. What does `$match` correspond to in SQL?
2. What does `_id` mean inside `$group`?
3. What does `$unwind` do?
4. What is the difference between `"category"` and `"$category"`?

## Answers

1. `WHERE` (and after a `$group`, it corresponds to `HAVING`).
2. The value by which the piles are made.
3. For each entry in a list, it makes its own document.
4. The first is the word "category". The second is the value of the field.
