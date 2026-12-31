---
title: Sorting and limiting
reviewed: 2027-01-01
reviewEveryMonths: 12
---

A table has **no order**. If you do not say how to sort, the rows come as it suits the database. Today it may look right, and tomorrow it does not.

## Think of a pile of photos

You throw photos into a box. If you want to see them by date, you must sort them. If you want only the three newest ones, you sort and take the top three.

## Sorting: `ORDER BY`

```sql
SELECT name, price FROM drinks ORDER BY price;
```

```text
     name      | price
---------------+-------
 Espresso      |  2.00
 Green tea     |  2.80
 Cappuccino    |  3.20
 Latte         |  3.50
 Hot chocolate |  3.60
 Chai latte    |  3.80
(6 rows)
```

- **`ASC`** (ascending) means from small to big. This is the default.
- **`DESC`** (descending) means from big to small.

```sql
SELECT name, price FROM drinks ORDER BY price DESC;
```

```text
     name      | price
---------------+-------
 Chai latte    |  3.80
 Hot chocolate |  3.60
 Latte         |  3.50
 Cappuccino    |  3.20
 Green tea     |  2.80
 Espresso      |  2.00
(6 rows)
```

## By several columns

```sql
SELECT category, name, price
FROM drinks
ORDER BY category, price DESC;
```

```text
 category |     name      | price
----------+---------------+-------
 coffee   | Latte         |  3.50
 coffee   | Cappuccino    |  3.20
 coffee   | Espresso      |  2.00
 other    | Hot chocolate |  3.60
 tea      | Chai latte    |  3.80
 tea      | Green tea     |  2.80
(6 rows)
```

First by category. **Within** the same category, the most expensive one first. A telephone book does the same: first surname, then first name.

## Only the first ones: `LIMIT`

The three most expensive drinks:

```sql
SELECT name, price FROM drinks ORDER BY price DESC LIMIT 3;
```

```text
     name      | price
---------------+-------
 Chai latte    |  3.80
 Hot chocolate |  3.60
 Latte         |  3.50
(3 rows)
```

`LIMIT` without `ORDER BY` gives you *any* three rows. That is rarely what you want.

## Page by page: `OFFSET`

A shop shows two drinks per page. For page 2, you skip the first two:

```sql
SELECT id, name FROM drinks ORDER BY id LIMIT 2 OFFSET 2;
```

```text
 id |    name
----+------------
  3 | Cappuccino
  4 | Green tea
(2 rows)
```

The calculation: `OFFSET = (page - 1) * rows per page`.

This is easy, and good for small lists. With page 5000, it gets slow, because the database must count all the rows before it. In *Finding and fixing slow queries*, you learn a better way.

## The same value twice

Imagine that ten drinks cost 3.50, and you sort only by price. Which of them comes first? The database may decide this anew each time. Then the same drink can appear on page 1 **and** on page 2.

The remedy: always add a column that is different in each row, usually the `id`:

```sql
SELECT id, name, price FROM drinks ORDER BY price DESC, id LIMIT 3;
```

```text
 id |     name      | price
----+---------------+-------
  5 | Chai latte    |  3.80
  6 | Hot chocolate |  3.60
  2 | Latte         |  3.50
(3 rows)
```

## Sorting by something calculated

You can use the name that you gave with `AS`:

```sql
SELECT order_id, quantity * unit_price AS total
FROM order_items
ORDER BY total DESC
LIMIT 3;
```

```text
 order_id | total
----------+-------
        5 | 10.50
        6 |  7.00
        2 |  6.40
(3 rows)
```

## The order of the words

A `SELECT` always has the same order. Learn it like a little rhyme:

```sql
SELECT   columns
FROM     table
WHERE    condition
ORDER BY sorting
LIMIT    number;
```

If you mix it up, you get a `syntax error`.

## Where is `NULL`?

Tom has no city. Where does he go when you sort?

```sql
SELECT name, city FROM customers ORDER BY city, name;
```

```text
 name |  city
------+---------
 Mina | Berlin
 Sara | Berlin
 Ali  | Hamburg
 Lena | Hamburg
 Tom  |
(5 rows)
```

In PostgreSQL, empty values come **last**. You can change this with `ORDER BY city NULLS FIRST`.

## Common mistakes

- **Relying on an order without `ORDER BY`.** It goes well for months, and then suddenly not.
- **`LIMIT` without `ORDER BY`.**
- **Pages sorted by a value that can repeat.** Add the `id`.
- **`WHERE` after `ORDER BY`.** First choose, then sort.

## Check yourself

1. In which order do the rows come without `ORDER BY`?
2. How do you get the cheapest drink?
3. There are 10 rows on a page. What is the `OFFSET` for page 4?
4. Why do you add `id` when sorting?

## Answers

1. In no guaranteed order.
2. `SELECT * FROM drinks ORDER BY price LIMIT 1;`
3. 30, because `(4 - 1) * 10 = 30`.
4. So that rows with the same value always have the same order.
