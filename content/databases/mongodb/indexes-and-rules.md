---
title: Indexes, rules and transactions
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You already know indexes and constraints from PostgreSQL. In MongoDB, they also exist, only with other commands. Here you can use what you have learned twice.

## Think of moving to another country

There, they also have traffic lights, only the button looks different. You do not have to learn traffic again.

## Indexes

```js
db.sales.insertMany(
  Array.from({ length: 50000 }, (_, i) => ({ customerId: (i * 7) % 5000, amount: i % 90 })),
);
const before = db.sales.find({ customerId: 42 }).explain("executionStats");
db.sales.createIndex({ customerId: 1, amount: -1 });
const after = db.sales.find({ customerId: 42 }).explain("executionStats");
[
  { stage: before.queryPlanner.winningPlan.stage, looked_at: before.executionStats.totalDocsExamined, found: before.executionStats.nReturned },
  { stage: after.queryPlanner.winningPlan.inputStage.stage, looked_at: after.executionStats.totalDocsExamined, found: after.executionStats.nReturned },
]
```

```text
[
  { stage: 'COLLSCAN', looked_at: 50000, found: 10 },
  { stage: 'IXSCAN', looked_at: 10, found: 10 }
]
```

- **`COLLSCAN`** (collection scan) = `Seq Scan`: every document was looked at.
- **`IXSCAN`** (index scan): only the right ones.

The best sign: **"looked at" is as big as "found".**

`explain("executionStats")` is the `EXPLAIN ANALYZE` of MongoDB. The order of the fields in an index follows the same rule: first what you search with `=`, then the sorting, then `<` and `>`.

An index on a list (`{ tags: 1 }`) works too. Each entry in the list is then found.

## Only once: unique

```js
db.customers.createIndex({ email: 1 }, { unique: true });
db.customers.insertOne({ name: "Mina", email: "mina@mail.com" });
db.customers.insertOne({ name: "Mina B.", email: "mina@mail.com" });
```

```text
MongoServerError: E11000 duplicate key error collection: m_indexes_and_rules.customers index: email_1 dup key: { email: "mina@mail.com" }
```

The error has the number **11000**. In your app, you check it just as you check `23505` in PostgreSQL.

## Rules for the form: validation

"No fixed form" is only the default. You can switch on rules:

```js
db.createCollection("products", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "price"],
      properties: {
        name: { bsonType: "string", minLength: 1 },
        price: { bsonType: ["int", "double", "decimal"], minimum: 0 },
        category: { enum: ["coffee", "tea", "other"] },
      },
    },
  },
});
db.products.insertOne({ name: "Mug", price: 9, color: "blue" });
try {
  db.products.insertOne({ name: "Mug", price: "9 euros" });
} catch (error) {
  print(error.message, "->", error.errInfo.details.schemaRulesNotSatisfied[0].propertiesNotSatisfied[0].propertyName);
}
```

```text
Document failed validation -> price
```

`color` was not mentioned and is still allowed. So you get the best of both: the important fields are checked, and the rest is free. **I recommend this for every collection** that several people or programs write to.

## Transactions

A change to **one** document is always complete or not at all. That is another reason to embed. If you must change several documents together, there are transactions:

```js
const session = db.getMongo().startSession();
const cafe = session.getDatabase(db.getName());
session.withTransaction(() => {
  cafe.drinks.updateOne({ _id: 1 }, { $inc: { stock: -1 } });
  cafe.orders.insertOne({ _id: 105, customer: "Tom", status: "paid", items: [{ drink: "Espresso", quantity: 1, price: 2 }] });
});
session.endSession();
[db.drinks.findOne({ _id: 1 }).stock, db.orders.countDocuments({ _id: 105 })]
```

```text
[ 39, 1 ]
```

They need a **replica set**, that is, several connected servers. In Atlas, you always have that. With a simple local server, you get an error: "Transaction numbers are only allowed on a replica set member".

If you need a transaction for nearly every action, your data are very strongly connected. Then ask yourself whether PostgreSQL would fit better.

## Backup

`mongodump` saves, and `mongorestore` puts back. All the rules from *Backups* apply here too: another place, automatically, and **test it**.

## Security

- MongoDB has users and rights too. Your app does not need an administrator.
- **"NoSQL injection" exists.** If you pass on what a user sends without checking it, they can send an object and not a text:

```js
// The login expects a text, but the attacker sends { "$ne": null }
db.users.findOne({ email: request.body.email, resetCode: request.body.code });
```

`{ "$ne": null }` means "is not empty", and this is true for everybody. So check each input: is it really a **string**? A library such as Zod does this in one line.

## Common mistakes

- **No indexes, "because NoSQL is fast".** Without an index, MongoDB also reads everything.
- **No validation.** After a year, there are three spellings of the same field.
- **Passing on `request.body` without checking.**

## Check yourself

1. What is a `COLLSCAN`?
2. How do you make sure that an email exists only once?
3. When do you need a transaction in MongoDB?
4. How does NoSQL injection work?

## Answers

1. Every document of the collection was looked at. An index is missing.
2. With a unique index on `email`.
3. When several documents must be changed together. For one document, you do not need it.
4. An attacker sends an object with an operator such as `$ne` where you expect a text.
