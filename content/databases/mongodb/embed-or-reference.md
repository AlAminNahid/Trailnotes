---
title: 'Embed or reference?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

This is **the** design question in MongoDB. Does the address belong *into* the customer document, or into its own collection? In SQL, you usually separate. Here, you often put together.

## Think of packing a suitcase

You pack toothbrush and toothpaste into the same bag, because you always need them together. The skis travel separately: they are big, and you rarely need them. **What is used together is packed together.**

## Embedding: everything in one document

```js
{
  _id: 7,
  name: "Mina",
  addresses: [
    { label: "home", city: "Berlin" },
    { label: "work", city: "Potsdam" }
  ]
}
```

- **One** query gets everything.
- Changing it is one single, safe step.
- **But:** the addresses exist only here. You can hardly ask for "all addresses in Berlin" on their own.

## Referencing: only the id

```js
// customers
{ _id: 7, name: "Mina" }

// orders
{ _id: 101, customerId: 7, total: 5.5 }
{ _id: 103, customerId: 7, total: 7 }
```

- Each collection stays small, and each fact is there only once.
- **But:** you need two queries, or `$lookup`. And nobody checks whether customer 7 exists. There are **no foreign keys**.

## Four questions that decide

| Question | Embed | Reference |
| --- | --- | --- |
| Do I always read it **together**? | Yes | No |
| **How many** are there? | Few (up to about a hundred) | Many, or without an end |
| Does it exist **on its own**? | No | Yes |
| Does it change often, and is it used **in many places**? | No | Yes |

## Examples

- **Addresses of a customer:** few, always read together. **Embed.**
- **Items of an order:** they belong to exactly this order and never change. **Embed.** You see it in our practice data.
- **Orders of a customer:** they get more and more over the years. **Reference.**
- **Comments on an article:** perhaps thousands. **Reference.**

## The hard limit: 16 MB

One document may be at most **16 megabytes** in size. That sounds like a lot. But a list that never stops growing reaches it one day, and long before that, everything gets slow, because the whole document is moved each time.

Remember: **a list without an end never goes into a document.**

## The middle way: copy a little

An order shows the name of the customer. Do you always want to look it up? Take what you **show** along:

```js
{
  _id: 101,
  customer: { _id: 7, name: "Mina" },
  items: [{ drinkId: 2, name: "Latte", price: 3.5, quantity: 1 }]
}
```

This is normal in MongoDB. Two cases are different, though:

- **The price in the order** *must* stay as it was. The copy is right for ever.
- **The name of the customer** can change. Then you must decide: may the old order show the old name? If not, you must update all the copies.

A second pattern is a **preview**: the article contains the 3 newest comments, and all the others are in their own collection. So the page is there with one query.

## Putting together after all: `$lookup`

```js
db.reviews.insertMany([
  { drinkId: 2, stars: 5, text: "Wonderful" },
  { drinkId: 2, stars: 4, text: "Good" },
  { drinkId: 4, stars: 3, text: "Okay" },
]);
db.drinks.aggregate([
  { $match: { _id: { $in: [2, 4] } } },
  { $lookup: { from: "reviews", localField: "_id", foreignField: "drinkId", as: "reviews" } },
  { $project: { _id: 0, name: 1, "reviews.stars": 1 } },
])
```

```text
[
  { name: 'Latte', reviews: [ { stars: 5 }, { stars: 4 } ] },
  { name: 'Green tea', reviews: [ { stars: 3 } ] }
]
```

This is a `LEFT JOIN`: the matching reviews come as a list into the field `reviews`. If you need `$lookup` in **every** query, this is a sign: either embed more, or a relational database would have been the better choice.

## The way to a good design

In SQL, you begin with the **data**: what is there? In MongoDB, you begin with the **questions**: what does my app show?

1. Write down the five most important pages.
2. For each one: which data do I need?
3. Design it so that each page needs **one** query, if possible.

## Common mistakes

- **A list that grows for ever**, such as all the messages in one chat document.
- **Everything separate, as in SQL.** Then you need five queries for one page.
- **Copying without a plan** for who updates the copies.
- **Forgetting that there are no foreign keys.** If you delete a customer, the orders stay behind.

## Check yourself

1. When do you embed?
2. Why should the comments not all be in the article?
3. How big may a document be?
4. With what do you begin when you design for MongoDB?

## Answers

1. When the data are always read together, are few, and do not exist on their own.
2. They can become more and more, without an end.
3. 16 megabytes.
4. With the questions: which pages does the app show, and which data do they need?
