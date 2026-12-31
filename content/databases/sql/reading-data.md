---
title: Reading data
reviewed: 2027-01-01
reviewEveryMonths: 12
---

`SELECT` is the command that you will write most often in your life with databases. You say which columns you want, from which table, and which rows.

Load `cafe.sql` from *Adding data*, so that you get the same results.

## Think of a librarian

"Please give me the titles of all books about cooking that are not lent out." You name what you want (titles), where from (books), and the conditions.

## Everything, or only some columns

```sql
SELECT * FROM drinks;
```

```text
 id |     name      | category | price | is_available
----+---------------+----------+-------+--------------
  1 | Espresso      | coffee   |  2.00 | t
  2 | Latte         | coffee   |  3.50 | t
  3 | Cappuccino    | coffee   |  3.20 | t
  4 | Green tea     | tea      |  2.80 | t
  5 | Chai latte    | tea      |  3.80 | t
  6 | Hot chocolate | other    |  3.60 | f
(6 rows)
```

The star means "all columns". (`t` is *true*, and `f` is *false*.)

It is better to name what you need:

```sql
SELECT name, price FROM drinks;
```

```text
     name      | price
---------------+-------
 Espresso      |  2.00
 Latte         |  3.50
 Cappuccino    |  3.20
 Green tea     |  2.80
 Chai latte    |  3.80
 Hot chocolate |  3.60
(6 rows)
```

In an app, avoid the star. You would also fetch columns that you do not need, such as a long description or a secret one.

## Only certain rows: `WHERE`

```sql
SELECT name, price
FROM drinks
WHERE price < 3;
```

```text
   name    | price
-----------+-------
 Espresso  |  2.00
 Green tea |  2.80
(2 rows)
```

The database looks at each row and asks: "Is it true?" Only then does the row come into the result.

| Sign | Meaning |
| --- | --- |
| `=` | Equal. In SQL, it is **one** sign, not three |
| `<>` | Not equal (`!=` works too) |
| `<` `>` `<=` `>=` | Smaller, bigger |

## Several conditions

```sql
SELECT name, category, price
FROM drinks
WHERE category = 'coffee' AND price > 2.50;
```

```text
    name    | category | price
------------+----------+-------
 Latte      | coffee   |  3.50
 Cappuccino | coffee   |  3.20
(2 rows)
```

- **`AND`**: both must be true.
- **`OR`**: one is enough.
- **`NOT`**: turns it around.

If you mix `AND` and `OR`, **use brackets**. `AND` is calculated first, just like multiplication:

```sql
SELECT name FROM drinks
WHERE (category = 'tea' OR category = 'other') AND is_available;
```

```text
    name
------------
 Green tea
 Chai latte
(2 rows)
```

Without the brackets, the hot chocolate would have to be available, but the tea would not. For a `boolean` column, you do not have to write `= true`.

## Three useful short forms

```sql
SELECT name, category FROM drinks WHERE category IN ('tea', 'other');
```

```text
     name      | category
---------------+----------
 Green tea     | tea
 Chai latte    | tea
 Hot chocolate | other
(3 rows)
```

```sql
SELECT name, price FROM drinks WHERE price BETWEEN 3 AND 3.50;
```

```text
    name    | price
------------+-------
 Latte      |  3.50
 Cappuccino |  3.20
(2 rows)
```

`BETWEEN` includes both ends. The 3.50 is in it.

```sql
SELECT name FROM drinks WHERE name ILIKE '%latte%';
```

```text
    name
------------
 Latte
 Chai latte
(2 rows)
```

- **`%`** stands for "anything, or nothing".
- **`LIKE`** looks at big and small letters. **`ILIKE`** does not care.

## Dates

Dates are compared like numbers. For a period, there is a safe pattern: **from the beginning, up to before the end**:

```sql
SELECT id, ordered_at, status
FROM orders
WHERE ordered_at >= '2027-01-05' AND ordered_at < '2027-01-06';
```

```text
 id |       ordered_at       |  status
----+------------------------+-----------
  3 | 2027-01-05 08:10:00+00 | paid
  4 | 2027-01-05 12:45:00+00 | paid
  5 | 2027-01-05 15:20:00+00 | cancelled
(3 rows)
```

Why not `BETWEEN '2027-01-05' AND '2027-01-05'`? A date without a time means midnight. You would find only orders from exactly 0:00.

## Calculating in the result

```sql
SELECT name, price, round(price * 1.10, 2) AS new_price
FROM drinks
WHERE category = 'tea';
```

```text
    name    | price | new_price
------------+-------+-----------
 Green tea  |  2.80 |      3.08
 Chai latte |  3.80 |      4.18
(2 rows)
```

This changes **nothing** in the table. It only calculates the answer.

## No duplicates: `DISTINCT`

```sql
SELECT DISTINCT category FROM drinks;
```

```text
 category
----------
 coffee
 tea
 other
(3 rows)
```

The order is by chance. You learn to sort in the next note.

## Common mistakes

- **`==` or `===`.** In SQL, you compare with one `=`.
- **`WHERE name = "Latte"`.** With double quotation marks, the database looks for a *column* called Latte.
- **`AND` and `OR` without brackets.**
- **`BETWEEN` for moments.** Better `>=` and `<`.

## Check yourself

1. What does `SELECT name FROM drinks WHERE price > 3` do?
2. When do you need brackets?
3. How do you find all names that begin with `C`?
4. Does `price * 1.10` change the table?

## Answers

1. It shows the names of all drinks that cost more than 3.
2. As soon as you mix `AND` and `OR`.
3. `WHERE name LIKE 'C%'`.
4. No. `SELECT` only reads.
