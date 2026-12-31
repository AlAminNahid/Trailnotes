---
title: Questions inside questions
reviewed: 2027-01-01
reviewEveryMonths: 12
---

"Which drinks cost more than the average?" For this you need two steps: first calculate the average, and then compare. SQL can put one question inside another.

## Think of preparing a meal

A recipe says: "Make the sauce first. Put it aside. Then cook the pasta and add the sauce." You solve a big task in small steps. That is exactly how you should write big queries.

## A question in brackets

```sql
SELECT name, price
FROM drinks
WHERE price > (SELECT avg(price) FROM drinks)
ORDER BY price;
```

```text
     name      | price
---------------+-------
 Cappuccino    |  3.20
 Latte         |  3.50
 Hot chocolate |  3.60
 Chai latte    |  3.80
(4 rows)
```

The part in brackets is a **subquery**. The database calculates it first (3.15), and then it uses the number as if you had typed it.

## A list from another question

Which drinks were in order 4?

```sql
SELECT name FROM drinks
WHERE id IN (SELECT drink_id FROM order_items WHERE order_id = 4);
```

```text
    name
------------
 Green tea
 Chai latte
(2 rows)
```

## Is there one at all? `EXISTS`

Which customers have already paid for something?

```sql
SELECT name FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id AND o.status = 'paid'
);
```

```text
 name
------
 Mina
 Ali
 Tom
(3 rows)
```

- For each customer, the database asks: "Is there at least one such order?"
- `SELECT 1` looks strange. What is in it does not matter. Only *whether* there is a row is important.
- Mina appears only once, even though she has three orders. With a `JOIN`, she would appear three times.

**`NOT EXISTS`** finds those without:

```sql
SELECT name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

```text
 name
------
 Lena
(1 row)
```

## Step by step: `WITH`

Subqueries inside subqueries are hard to read. With `WITH`, you give each step a **name**. This is called a **CTE** (common table expression):

```sql
WITH order_totals AS (
  SELECT order_id, sum(quantity * unit_price) AS total
  FROM order_items
  GROUP BY order_id
)
SELECT o.id, o.status, t.total
FROM orders o
JOIN order_totals t ON t.order_id = o.id
WHERE t.total > 6
ORDER BY t.total DESC;
```

```text
 id |  status   | total
----+-----------+-------
  6 | paid      | 10.80
  5 | cancelled | 10.50
  8 | open      |  6.70
  4 | paid      |  6.60
  2 | paid      |  6.40
(5 rows)
```

Read it from top to bottom:

1. Calculate the total for each order. Call the result `order_totals`.
2. Use it like a normal table.

It exists only for this one query. Nothing is saved.

## Several steps

"Which customers spent more than the average customer?"

```sql
WITH spent AS (
  SELECT o.customer_id, sum(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'paid' AND o.customer_id IS NOT NULL
  GROUP BY o.customer_id
),
average AS (
  SELECT avg(total) AS value FROM spent
)
SELECT c.name, s.total, round(a.value, 2) AS average
FROM spent s
JOIN customers c ON c.id = s.customer_id
CROSS JOIN average a
WHERE s.total > a.value;
```

```text
 name | total | average
------+-------+---------
 Mina | 19.80 |   10.07
(1 row)
```

The second step uses the first one. The tables are separated by commas, and `WITH` is written only once.

**How to test it:** write `SELECT * FROM spent;` at the end and look at the first step on its own. When it is right, go on.

## Which one do I take?

| You want … | Take |
| --- | --- |
| to compare with one number | A subquery in brackets |
| only to know *whether* there is something | `EXISTS` |
| columns from both tables | `JOIN` |
| several steps | `WITH` |

## Good to know: trees

With `WITH RECURSIVE`, a query can call itself, for example for "all employees under this boss, and those under them". You need it rarely. But it is good to know that it exists.

## Common mistakes

- **A subquery that gives several rows after `=`.** "more than one row returned by a subquery". Take `IN`.
- **`NOT IN` with possible `NULL`.** Take `NOT EXISTS`.
- **One query with 80 lines.** Cut it into steps with `WITH`.

## Check yourself

1. What does the database calculate first in `WHERE price > (SELECT avg(price) …)`?
2. When is `EXISTS` better than a `JOIN`?
3. What is a CTE good for?
4. Is the table from `WITH` saved?

## Answers

1. The part in brackets.
2. When you only want to know whether there is something. No row appears twice.
3. It cuts a big query into named steps that you can read and test one by one.
4. No, it exists only during this query.
