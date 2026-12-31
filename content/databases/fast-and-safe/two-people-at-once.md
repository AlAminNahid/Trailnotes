---
title: Two people at the same time
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Your app works perfectly when you test it alone. With a hundred guests, strange things happen: sold twice, a change disappeared. The reason is nearly always the same: **between looking and writing, somebody else was faster.**

## Think of the last piece of cake

You look into the fridge: one piece of cake is left. You fetch a plate. In the meantime, your sister eats it. You come back with your plate, and you were *sure* that it was there.

## The classic mistake: look, calculate, write

There are 5 mugs in stock. Mina and Ali each buy one, at the same moment:

```text
 Mina's request                      Ali's request
 -------------------------------     -------------------------------
 SELECT stock  ->  5
                                     SELECT stock  ->  5
 (calculates 5 - 1 = 4)
                                     (calculates 5 - 1 = 4)
 UPDATE … SET stock = 4
                                     UPDATE … SET stock = 4
```

Two mugs were sold, but the stock says 4. One sale is lost. This is called a **lost update**.

`BEGIN` and `COMMIT` alone do **not** help here. Both transactions are correct on their own.

## Solution 1: let the database calculate

This is the best solution, whenever it is possible:

```sql
CREATE TABLE products (
  id    integer PRIMARY KEY,
  name  text NOT NULL,
  stock integer NOT NULL
);
INSERT INTO products VALUES (1, 'Mug', 5), (2, 'Teapot', 1);

UPDATE products SET stock = stock - 1
WHERE id = 1 AND stock > 0
RETURNING stock;
```

```text
CREATE TABLE
INSERT 0 2
 stock
-------
     4
(1 row)

UPDATE 1
```

There is no gap between looking and writing any more. If two such commands arrive at once, the second one **waits** until the first one is finished, and then it calculates with the new value.

`AND stock > 0` is the check. If the stock was empty, you get `UPDATE 0`, and your app says "sold out".

## Solution 2: reserve the row

Sometimes the calculation is too complicated for one command. Then you say: "I am working on this row. Everybody else, please wait."

```sql
BEGIN;
SELECT * FROM products WHERE id = 2 FOR UPDATE;
-- your app checks and calculates in peace here
UPDATE products SET stock = 0 WHERE id = 2;
COMMIT;
```

**`FOR UPDATE`** locks the row until `COMMIT`. If Ali asks for the same row with `FOR UPDATE`, he waits. Then he sees the *new* stock.

Normal reading is not blocked. Whoever only wants to look at the product can do that at any time.

## Solution 3: notice that something has changed

Two colleagues open the same article to edit it. One of them goes for lunch in between. You do not want to lock it for an hour. So you give the row a **version number**:

```sql
CREATE TABLE articles (
  id      integer PRIMARY KEY,
  body    text NOT NULL,
  version integer NOT NULL DEFAULT 1
);
INSERT INTO articles VALUES (1, 'First text');

UPDATE articles SET body = 'Text by Mina', version = version + 1
WHERE id = 1 AND version = 1;
```

```text
CREATE TABLE
INSERT 0 1
UPDATE 1
```

Ali still has version 1 on his screen and saves too:

```sql
UPDATE articles SET body = 'Text by Ali', version = version + 1
WHERE id = 1 AND version = 1;
```

```text
UPDATE 0
```

**`UPDATE 0`**: nobody has version 1 any more. Your app tells him: "Somebody else has changed this in the meantime." Nothing was overwritten in secret. This is called **optimistic locking**.

## Which one do I take?

| Situation | Solution |
| --- | --- |
| Counting, stock, points | One command that calculates |
| Several steps that belong together | `FOR UPDATE` |
| People edit something for minutes | Version number |
| "May exist only once" | `UNIQUE` |

## Isolation levels in short

You can tell the database how strictly it should separate transactions:

- **Read Committed** (the default): each command sees what is saved *at this moment*.
- **Repeatable Read**: the whole transaction sees the state from its beginning. Good for reports.
- **Serializable**: as if everybody came one after the other. If this is not possible, you get an error and must **try again**.

```sql
BEGIN ISOLATION LEVEL SERIALIZABLE;
```

For most apps, the default together with the three solutions above is enough.

## Try it with two windows

Open `psql` twice. Write this in the first window, and *don't* finish it:

```sql
BEGIN;
UPDATE products SET stock = stock - 1 WHERE id = 1;
```

Now write the same `UPDATE` in the second window. It hangs! It is waiting. Type `COMMIT;` in the first window, and the second one goes on at once. If you have seen this once, you will never forget it.

## Common mistakes

- **`SELECT`, then calculate in the app, then `UPDATE` with a fixed number.**
- **Believing that `BEGIN` alone protects you from this.**
- **Not looking at the number of changed rows.** `UPDATE 0` is an important message.

## Check yourself

1. What is a lost update?
2. Why is `SET stock = stock - 1` safer than `SET stock = 4`?
3. What does `FOR UPDATE` do?
4. When is a version number the best solution?

## Answers

1. Two people change the same value, and one of the changes disappears.
2. The database calculates with the current value, without a gap between reading and writing.
3. It locks the rows that were read until the end of the transaction.
4. When people work on something for a long time and you do not want to lock it.
