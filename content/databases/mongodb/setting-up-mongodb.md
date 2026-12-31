---
title: Setting up MongoDB
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You need a server and a tool to talk to it. In ten minutes, you will have saved your first document.

## Think of a filing cabinet and a secretary

The server is the cabinet with the folders. The tool, **`mongosh`**, is the secretary: you say something, and they fetch it.

## Get a server

**Way 1: Atlas, in the cloud.** Atlas is the service of MongoDB, with a free small level. You register at [mongodb.com/atlas](https://www.mongodb.com/atlas) and get a connection address. You must allow your own IP address there.

**Way 2: Docker.**

```bash
docker run --name cafe-mongo -p 27017:27017 -d mongo:9
docker exec -it cafe-mongo mongosh
```

**Way 3: install it.** The guide for your system is in the official documentation, under "Install MongoDB Community Edition".

The usual port is `27017`, and an address looks like this:

```text
mongodb://localhost:27017/cafe
```

## The tools

- **`mongosh`**: the terminal. It understands **JavaScript**.
- **MongoDB Compass**: a free program with windows, in which you see your documents and can click.

## First steps

```text
test> use cafe
switched to db cafe
cafe> show collections
```

`use cafe` goes into the database `cafe`. You do not have to create it. It appears as soon as you save the first thing. That is convenient, but also a trap: if you mistype the name, you get an empty new database and no error.

## Save the first document

```js
db.drinks.insertOne({ name: "Latte", price: 3.5, tags: ["milk", "hot"] })
```

```text
{
  acknowledged: true,
  insertedId: ObjectId('6b36a7cc44f6c1c6be210d7e')
}
```

- **`db`** is the current database.
- **`drinks`** is the collection. It is created now.
- **`insertedId`** is the new `_id`.

An **`ObjectId`** contains the time at the front and chance behind it. So new documents are sorted by time, similar to a UUID v7.

And read it again:

```js
db.drinks.findOne({ name: "Latte" }, { _id: 0 })
```

```text
{ name: 'Latte', price: 3.5, tags: [ 'milk', 'hot' ] }
```

## The practice data

All the next notes work with these. Copy the block into `mongosh`:

```js
// cafe-mongo.js
db.drinks.drop();
db.drinks.insertMany([
  { _id: 1, name: "Espresso", category: "coffee", price: 2, tags: ["hot", "strong"], stock: 40 },
  { _id: 2, name: "Latte", category: "coffee", price: 3.5, tags: ["hot", "milk"], stock: 25,
    nutrition: { calories: 190, sugar: 14 } },
  { _id: 3, name: "Iced latte", category: "coffee", price: 3.9, tags: ["cold", "milk"], stock: 12,
    nutrition: { calories: 160, sugar: 12 } },
  { _id: 4, name: "Green tea", category: "tea", price: 2.8, tags: ["hot"], stock: 60 },
  { _id: 5, name: "Lemonade", category: "cold drinks", price: 3.2, tags: ["cold"], stock: 0,
    nutrition: { calories: 120, sugar: 28 } },
]);

db.orders.drop();
db.orders.insertMany([
  { _id: 101, customer: "Mina", status: "paid", at: new Date("2027-01-04T08:15:00Z"),
    items: [{ drink: "Latte", quantity: 1, price: 3.5 }, { drink: "Espresso", quantity: 1, price: 2 }] },
  { _id: 102, customer: "Ali", status: "paid", at: new Date("2027-01-04T09:30:00Z"),
    items: [{ drink: "Iced latte", quantity: 2, price: 3.9 }] },
  { _id: 103, customer: "Mina", status: "paid", at: new Date("2027-01-05T08:10:00Z"),
    items: [{ drink: "Latte", quantity: 2, price: 3.5 }] },
  { _id: 104, customer: "Sara", status: "cancelled", at: new Date("2027-01-05T15:20:00Z"),
    items: [{ drink: "Lemonade", quantity: 3, price: 3.2 }] },
]);
```

I have given out the `_id` myself here, so that the results are easier to read. In a real app, you leave that to MongoDB.

## What about money?

`3.5` is stored as an inexact decimal number here. This is good enough for practising. For real money, take whole cents (`price: 350`) or the type `Decimal128`.

## Common mistakes

- **A typing mistake in the name of a database or collection.** You get no error, only an empty result.
- **A server without a password on the internet.** Such databases have been emptied by strangers many thousands of times. Never open the port to everybody.
- **In Atlas: your IP address is not allowed.** Then the connection just takes for ever.

## Check yourself

1. What does `use cafe` do if this database does not exist?
2. Which language does `mongosh` understand?
3. What does an `ObjectId` begin with?
4. How do you store real money?

## Answers

1. It switches to it. It is really created only when something is saved.
2. JavaScript.
3. With the time of creation.
4. As whole cents or as `Decimal128`.
