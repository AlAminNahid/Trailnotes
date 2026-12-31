---
title: Counting and grouping
reviewed: 2027-01-01
reviewEveryMonths: 12
---

"How many drinks did we sell?" "What is the average price?" For such questions, the database squeezes many rows into **one** answer.

## Think of sorting coins

You empty the till onto the table and make piles: all 1-euro coins, all 2-euro coins. Then you count each pile. Making piles is `GROUP BY`, and counting is `count`.

## One answer for the whole table

```sql
SELECT count(*)              AS drinks,
       min(price)            AS cheapest,
       max(price)            AS most_expensive,
       round(avg(price), 2)  AS average
FROM drinks;
```

```text
 drinks | cheapest | most_expensive | average
--------+----------+----------------+---------
      6 |     2.00 |           3.80 |    3.15
(1 row)
```

| Function | What does it do? |
| --- | --- |
| `count(*)` | Counts the rows |
| `sum(x)` | Adds up |
| `avg(x)` | Average |
| `min(x)`, `max(x)` | Smallest and biggest |

Six rows went in, and one came out. Such functions are called **aggregate functions**.

## One answer per pile: `GROUP BY`

```sql
SELECT category, count(*) AS drinks, round(avg(price), 2) AS average
FROM drinks
GROUP BY category
ORDER BY category;
```

```text
 category | drinks | average
----------+--------+---------
 coffee   |      3 |    2.90
 other    |      1 |    3.60
 tea      |      2 |    3.30
(3 rows)
```

Read it from the back: make one pile per category, and count each pile.

```text
Espresso    coffee ┐
Latte       coffee ├─> coffee: 3
Cappuccino  coffee ┘
Green tea   tea    ┐
Chai latte  tea    ┴─> tea: 2
Hot choc.   other  ──> other: 1
```

## The most important rule

After `SELECT`, there may only be:

1. columns that are in `GROUP BY`, or
2. aggregate functions.

What happens if you want the name too?

```sql
SELECT category, name, count(*) FROM drinks GROUP BY category;
```

```text
ERROR:  column "drinks.name" must appear in the GROUP BY clause or be used in an aggregate function
LINE 1: SELECT category, name, count(*) FROM drinks GROUP BY categor...
                         ^
```

The pile "coffee" has three names. Which one should the database show? It cannot know that, so it refuses.

## Turnover per order

```sql
SELECT order_id, sum(quantity) AS cups, sum(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
ORDER BY total DESC;
```

```text
 order_id | cups | total
----------+------+-------
        6 |    3 | 10.80
        5 |    3 | 10.50
        8 |    2 |  6.70
        4 |    2 |  6.60
        2 |    2 |  6.40
        1 |    2 |  5.50
        7 |    2 |  4.00
        3 |    1 |  3.50
(8 rows)
```

## Filtering piles: `HAVING`

Only orders over 7 euros:

```sql
SELECT order_id, sum(quantity * unit_price) AS total
FROM order_items
GROUP BY order_id
HAVING sum(quantity * unit_price) > 7
ORDER BY total DESC;
```

```text
 order_id | total
----------+-------
        6 | 10.80
        5 | 10.50
(2 rows)
```

- **`WHERE`** sorts out **rows**, before the piles are made.
- **`HAVING`** sorts out **piles**, after they are counted.

If something can be done with `WHERE`, take `WHERE`. Then the database has fewer rows to count.

## Counting only some: `FILTER`

```sql
SELECT count(*)                                    AS all_orders,
       count(*) FILTER (WHERE status = 'paid')      AS paid,
       count(*) FILTER (WHERE status = 'cancelled') AS cancelled
FROM orders;
```

```text
 all_orders | paid | cancelled
------------+------+-----------
          8 |    6 |         1
(1 row)
```

This gives you several numbers in one row. It is ideal for a dashboard.

## Per day

```sql
SELECT ordered_at::date AS day, count(*) AS orders
FROM orders
WHERE status <> 'cancelled'
GROUP BY day
ORDER BY day;
```

```text
    day     | orders
------------+--------
 2027-01-04 |      2
 2027-01-05 |      2
 2027-01-06 |      2
 2027-01-07 |      1
(4 rows)
```

`::date` cuts off the time. So all orders of a day land on the same pile. A day without orders does not appear, because there is no pile for it.

## Counting different ones

```sql
SELECT count(customer_id) AS orders_with_customer,
       count(DISTINCT customer_id) AS different_customers
FROM orders;
```

```text
 orders_with_customer | different_customers
----------------------+---------------------
                    7 |                   4
(1 row)
```

## In which order does the database work?

You write `SELECT` first, but it comes nearly last:

```text
FROM  ->  WHERE  ->  GROUP BY  ->  HAVING  ->  SELECT  ->  ORDER BY  ->  LIMIT
```

This explains why `WHERE count(*) > 3` does not work. At that moment, nobody has counted yet.

## Common mistakes

- **A column that is not in `GROUP BY`.**
- **`WHERE sum(…) > 7`.** This belongs into `HAVING`.
- **`sum` of nothing.** If there are no rows, `sum` gives `NULL` and not 0. Write `COALESCE(sum(x), 0)`.

## Check yourself

1. What does `GROUP BY city` do?
2. What is the difference between `WHERE` and `HAVING`?
3. How do you count the customers per city?
4. Why is `SELECT category, name … GROUP BY category` wrong?

## Answers

1. It makes one pile for each city, and there is one row in the result for each pile.
2. `WHERE` filters rows before grouping, and `HAVING` filters groups afterwards.
3. `SELECT city, count(*) FROM customers GROUP BY city;`
4. There are several names in one category, and the database does not know which one to show.
