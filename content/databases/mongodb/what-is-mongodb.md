---
title: 'What is MongoDB?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

MongoDB is the best-known **document database**. It does not store rows in tables but whole objects, as you know them from JavaScript.

## Think of folders in place of lists

In a relational database, a patient's data are on several lists: addresses here, appointments there. In a document database, there is **one folder per patient**, and everything about them is inside. You take out one folder and have it all.

## What does a document look like?

```js
{
  _id: ObjectId("65a1f0c2e4b0a1b2c3d4e5f6"),
  name: "Latte",
  price: 3.5,
  sizes: ["small", "large"],
  nutrition: { calories: 190, milk: true }
}
```

It looks like a JavaScript object. A field can contain a **list** (`sizes`) or **another object** (`nutrition`). In a table, you would need further tables for this.

## The words

| In PostgreSQL | In MongoDB |
| --- | --- |
| Table | **Collection** |
| Row | **Document** |
| Column | **Field** |
| `id` | **`_id`**. It is always there. If you give none, MongoDB creates one |
| `JOIN` | Mostly not needed, otherwise `$lookup` |

## No fixed form

In one collection, two documents may look different:

```js
{ name: "Espresso machine", watts: 1350, color: "red" }
{ name: "T-shirt", size: "M", color: "white" }
```

Nobody has to say in advance which fields there are. That is practical for things that really differ from each other.

But be careful: "no fixed form" does not mean "no form". If one part of your app writes `price` and another one writes `cost`, nobody complains, and later you search for hours. The rules must then be in your code, or you switch on **validation**. You will see that in *Indexes and rules*.

## When does MongoDB fit?

**Good:**

- Product catalogues in which every product has different fields
- Articles, profiles, settings: things that you always read as a whole
- Data from other services that already come as JSON

**Not so good:**

- Many relationships in all directions: customers, orders, invoices, stock
- Questions that nobody knows yet: "What do people buy who …?"
- Accounts and money, if many documents must change together (it can do that, but SQL is made for it)

## Is MongoDB still needed?

PostgreSQL has `jsonb`. For a few flexible fields, this is often enough. MongoDB is worth it if **nearly everything** in your app is a document, or if your team already works with it.

You will meet it in many jobs, because it is part of the well-known "MERN stack" (MongoDB, Express, React, Node.js). So it is good to know it, even if you usually take PostgreSQL.

## Common mistakes

- **Taking MongoDB because you do not want to learn SQL.** You will need SQL anyway.
- **Rebuilding tables:** one collection per table, and then joining everything. Then you have the disadvantages of both.
- **Believing that you need no plan.** The design is even *more* important here. More about this is in *Embed or reference?*

## Check yourself

1. What is a collection?
2. Do all documents in a collection need the same fields?
3. Name a case in which MongoDB fits well.
4. What must you watch out for if there is no fixed form?

## Answers

1. A group of documents, similar to a table.
2. No.
3. For example, a product catalogue in which each product has different properties.
4. That all parts of the app use the same names and types. Nobody checks it for you automatically.
