---
title: Changing and deleting data
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Prices go up, and guests cancel. `UPDATE` changes rows, and `DELETE` removes them. Both work at once and without asking. So you learn the safe way right from the beginning.

## Think of a permanent marker

`SELECT` is looking. `UPDATE` and `DELETE` are writing with a permanent marker. Before you write, you look where the pen is.

## Changing: `UPDATE`

```sql
UPDATE drinks SET price = 3.70 WHERE name = 'Latte';
```

```text
UPDATE 1
```

- **`UPDATE drinks`**: in this table …
- **`SET price = 3.70`**: … put this value in …
- **`WHERE name = 'Latte'`**: … but only here.

The answer `UPDATE 1` says: one row was changed. **Always read this number.** If you expected 1 and it says 6, something went wrong.

## With the old value

All teas become 10 % more expensive:

```sql
UPDATE drinks
SET price = round(price * 1.10, 2)
WHERE category = 'tea'
RETURNING name, price;
```

```text
    name    | price
------------+-------
 Green tea  |  3.08
 Chai latte |  4.18
(2 rows)

UPDATE 2
```

`RETURNING` shows you the changed rows at once.

Several columns are separated by commas: `SET price = 4, is_available = false`.

## Deleting: `DELETE`

```sql
DELETE FROM orders WHERE status = 'cancelled';
```

```text
DELETE 1
```

The items of this order disappeared too, because we wrote `ON DELETE CASCADE` in `cafe.sql`. More about this comes in the next but one note.

## The most expensive mistake in SQL

What happens if you forget the `WHERE`?

```sql
UPDATE drinks SET price = 1;   -- EVERY drink costs 1 now
DELETE FROM customers;         -- ALL customers are gone
```

The database does exactly what you say. This has happened to nearly every developer once. Here are three habits that protect you.

### Habit 1: first `SELECT`, then change

Write the condition with `SELECT` first and look at the rows:

```sql
SELECT * FROM drinks WHERE category = 'other';
```

```text
 id |     name      | category | price | is_available
----+---------------+----------+-------+--------------
  6 | Hot chocolate | other    |  3.60 | f
(1 row)
```

Are these the right ones? Only now do you replace `SELECT *` with `DELETE`.

### Habit 2: with a way back

`BEGIN` starts a **transaction**. Until you say `COMMIT`, nothing is final:

```sql
BEGIN;
UPDATE drinks SET price = 1;
```

```text
BEGIN
UPDATE 6
```

"6 rows"? I wanted only one! Go back:

```sql
ROLLBACK;
SELECT name, price FROM drinks ORDER BY id LIMIT 3;
```

```text
ROLLBACK
    name    | price
------------+-------
 Espresso   |  2.00
 Latte      |  3.70
 Cappuccino |  3.20
(3 rows)
```

As if nothing had happened. If everything had been right, you would have written `COMMIT;`. More about this is in *Transactions*.

### Habit 3: use the `id`

`WHERE id = 7` hits exactly one row. `WHERE name = 'Ali'` can hit three.

## Really delete, or only hide?

If you delete a drink, what happens to the old orders with it? Often it is better not to delete, but to **mark**:

```sql
UPDATE drinks SET is_available = false WHERE id = 5;
```

The menu shows only `WHERE is_available`. The old invoices stay right. This is called a **soft delete**.

But: if somebody asks you to delete their **personal data**, in many countries you really must remove it, and not only hide it.

## Emptying a whole table

`TRUNCATE order_items;` empties a table very quickly. It is good for test data, and dangerous everywhere else.

## Common mistakes

- **No `WHERE`.** See above.
- **`UPDATE … SET a = 1 AND b = 2`.** The columns are separated by a **comma**, not by `AND`.
- **Not looking at the number of rows.**
- **`BEGIN` and then going to lunch.** Until you finish, others may have to wait for you.

## Check yourself

1. What does `UPDATE 3` mean in the answer?
2. What happens with `DELETE FROM orders;`?
3. How can you try out an `UPDATE` and take it back?
4. What is a soft delete?

## Answers

1. Three rows were changed.
2. All orders are deleted.
3. `BEGIN;`, then the `UPDATE`, then `ROLLBACK;`.
4. The row stays, but it is marked as hidden or deleted.
