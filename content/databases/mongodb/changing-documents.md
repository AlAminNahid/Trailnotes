---
title: Changing documents
reviewed: 2027-01-01
reviewEveryMonths: 6
---

In MongoDB, you usually change not the whole document but only certain fields. For this, there are operators such as "set", "add to it" and "append to the list".

## Think of a sticky note

You do not write the whole recipe again. You stick a note on it: "Sugar: 10 g more." The operator is the note.

## Setting fields: `$set`

```js
db.drinks.updateOne({ name: "Latte" }, { $set: { price: 3.7, "nutrition.sugar": 13 } })
```

```text
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}
```

- **The first object:** which document?
- **The second one:** what should happen?
- **`matchedCount`**: how many were found. **`modifiedCount`**: how many were really changed.

If the field does not exist, it is created. `updateOne` changes the first hit, and `updateMany` changes all of them.

## Calculating: `$inc`

Two lattes were sold:

```js
db.drinks.findOneAndUpdate(
  { name: "Latte", stock: { $gte: 2 } },
  { $inc: { stock: -2 } },
  { returnDocument: "after", projection: { _id: 0, name: 1, stock: 1 } },
)
```

```text
{ name: 'Latte', stock: 23 }
```

You know this pattern from *Two people at the same time*: checking (`stock ≥ 2`) and changing are **one** step. A change to **one** document is always complete or not at all. Nobody can come in between.

`findOneAndUpdate` also gives you the document back, with `returnDocument: "after"` in its new state.

## Lists: `$push`, `$addToSet`, `$pull`

```js
db.drinks.updateOne({ name: "Latte" }, { $addToSet: { tags: "popular" } });
db.drinks.updateOne({ name: "Latte" }, { $addToSet: { tags: "popular" } });
db.drinks.updateOne({ name: "Latte" }, { $pull: { tags: "hot" } });
db.drinks.findOne({ name: "Latte" }, { _id: 0, tags: 1 })
```

```text
{ tags: [ 'milk', 'popular' ] }
```

| Operator | What does it do? |
| --- | --- |
| `$push` | Appends something, even if it is already there |
| `$addToSet` | Appends it only if it is not there yet |
| `$pull` | Removes all matching ones |

"popular" is there only once, although we added it twice.

## Changing one object in a list

In order 101, the guest wants two espressos after all:

```js
db.orders.updateOne(
  { _id: 101, "items.drink": "Espresso" },
  { $set: { "items.$.quantity": 2 } },
);
db.orders.findOne({ _id: 101 }, { _id: 0, items: 1 })
```

```text
{
  items: [
    { drink: 'Latte', quantity: 1, price: 3.5 },
    { drink: 'Espresso', quantity: 2, price: 2 }
  ]
}
```

The **`$`** in the middle stands for "the element of the list that you found in the filter".

## Removing a field: `$unset`

```js
db.drinks.updateMany({}, { $unset: { nutrition: "" } })
```

```text
{
  acknowledged: true,
  insertedId: null,
  matchedCount: 5,
  modifiedCount: 3,
  upsertedCount: 0
}
```

## Change it, or create it: upsert

```js
db.visits.updateOne(
  { page: "/menu" },
  { $inc: { count: 1 }, $setOnInsert: { since: new Date("2027-01-05") } },
  { upsert: true },
);
db.visits.updateOne({ page: "/menu" }, { $inc: { count: 1 } }, { upsert: true });
db.visits.findOne({ page: "/menu" }, { _id: 0 })
```

```text
{ page: '/menu', count: 2, since: ISODate('2027-01-05T00:00:00.000Z') }
```

The first time, the document does not exist, so it is created. The second time, only the number goes up. `$setOnInsert` works only when it is created.

## The dangerous neighbour: `replaceOne`

`replaceOne({ name: "Latte" }, { price: 4 })` replaces the **whole** document. Name, tags, stock: everything is gone, except the `_id`. You nearly always want `updateOne` with `$set`.

## Deleting

```js
db.orders.deleteMany({ status: "cancelled" })
```

```text
{ acknowledged: true, deletedCount: 1 }
```

`deleteMany({})` with an empty filter deletes **everything**. The same habit as in SQL helps: first look with `find`, and then delete with the same filter.

## Common mistakes

- **`updateOne(filter, { price: 4 })` without `$set`.** You get an error. That is good, because in old versions it replaced the whole document.
- **Reading, calculating in the app, writing.** Take `$inc`.
- **Not looking at `matchedCount`.** If it is 0, nothing was found and nothing was changed, without an error.
- **An empty filter with `deleteMany`.**

## Check yourself

1. What is the difference between `updateOne` and `replaceOne`?
2. How do you reduce the stock by 1, safely?
3. When do you take `$addToSet` and not `$push`?
4. What does `upsert: true` do?

## Answers

1. `updateOne` changes certain fields. `replaceOne` replaces the whole document.
2. `updateOne({ _id: …, stock: { $gte: 1 } }, { $inc: { stock: -1 } })`.
3. When each value should appear only once in the list.
4. If nothing is found, a new document is created.
