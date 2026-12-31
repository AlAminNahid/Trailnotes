---
title: Window functions
reviewed: 2027-01-01
reviewEveryMonths: 12
---

With `GROUP BY`, many rows become one. But sometimes you want to **keep** every row and still see something about its neighbours: a rank, a running total, a comparison with yesterday. That is what window functions are for.

## Think of a race

At the finish, every runner gets a slip: "Your time: 12.4 seconds. Your place: 3." Nobody disappears from the list. But to know the place, you must look at all the others. This view of the others is the **window**.

## The difference to `GROUP BY`

```sql
SELECT name, category, price,
       round(avg(price) OVER (PARTITION BY category), 2) AS category_average
FROM drinks
ORDER BY category, price;
```

```text
     name      | category | price | category_average
---------------+----------+-------+------------------
 Espresso      | coffee   |  2.00 |             2.90
 Cappuccino    | coffee   |  3.20 |             2.90
 Latte         | coffee   |  3.50 |             2.90
 Hot chocolate | other    |  3.60 |             3.60
 Green tea     | tea      |  2.80 |             3.30
 Chai latte    | tea      |  3.80 |             3.30
(6 rows)
```

All six rows are still there. Next to each one is the average of its category.

- **`OVER (…)`** makes a normal function into a window function.
- **`PARTITION BY category`** says who belongs into the window: all those with the same category.

## Rank and number

```sql
SELECT name, price,
       row_number() OVER (ORDER BY price DESC) AS place
FROM drinks;
```

```text
     name      | price | place
---------------+-------+-------
 Chai latte    |  3.80 |     1
 Hot chocolate |  3.60 |     2
 Latte         |  3.50 |     3
 Cappuccino    |  3.20 |     4
 Green tea     |  2.80 |     5
 Espresso      |  2.00 |     6
(6 rows)
```

Inside `OVER`, `ORDER BY` says by what the places are given.

If two drinks cost the same, `row_number()` still gives them two different numbers. **`rank()`** gives both the same place, as in sport.

## The best of each group

"The most expensive drink of **each** category." This is one of the most frequent tasks of all, and with `GROUP BY` it is difficult:

```sql
WITH places AS (
  SELECT name, category, price,
         row_number() OVER (PARTITION BY category ORDER BY price DESC) AS place
  FROM drinks
)
SELECT category, name, price
FROM places
WHERE place = 1
ORDER BY category;
```

```text
 category |     name      | price
----------+---------------+-------
 coffee   | Latte         |  3.50
 other    | Hot chocolate |  3.60
 tea      | Chai latte    |  3.80
(3 rows)
```

1. In each category, the counting begins again at 1.
2. Then you keep only place 1.

With `place <= 3`, you get the top three of each category. You need the step with `WITH`, because `WHERE` is calculated **before** the window functions.

## Running total

The till grows from order to order:

```sql
WITH totals AS (
  SELECT o.id, sum(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'paid'
  GROUP BY o.id
)
SELECT id, total, sum(total) OVER (ORDER BY id) AS in_the_till
FROM totals
ORDER BY id;
```

```text
 id | total | in_the_till
----+-------+-------------
  1 |  5.50 |        5.50
  2 |  6.40 |       11.90
  3 |  3.50 |       15.40
  4 |  6.60 |       22.00
  6 | 10.80 |       32.80
  7 |  4.00 |       36.80
(6 rows)
```

If there is an `ORDER BY` in the window, `sum` adds only **up to this row**.

## Comparing with the row before: `lag`

How much more or less than the day before?

```sql
WITH days AS (
  SELECT o.ordered_at::date AS day, sum(i.quantity * i.unit_price) AS total
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  WHERE o.status = 'paid'
  GROUP BY day
)
SELECT day, total,
       lag(total) OVER (ORDER BY day)         AS day_before,
       total - lag(total) OVER (ORDER BY day) AS difference
FROM days
ORDER BY day;
```

```text
    day     | total | day_before | difference
------------+-------+------------+------------
 2027-01-04 | 11.90 |            |
 2027-01-05 | 10.10 |      11.90 |      -1.80
 2027-01-06 | 14.80 |      10.10 |       4.70
(3 rows)
```

- **`lag(x)`** takes the value from the row **before**.
- **`lead(x)`** takes it from the row **after**.

The first day has no day before, so it is empty.

## The most important ones at a glance

| Function | Gives you |
| --- | --- |
| `row_number()` | 1, 2, 3, 4 |
| `rank()` | 1, 2, 2, 4 with a tie |
| `dense_rank()` | 1, 2, 2, 3 with a tie |
| `lag(x)`, `lead(x)` | The value before or after |
| `sum(x) OVER (ORDER BY …)` | A running total |
| `avg(x) OVER (PARTITION BY …)` | The average of the group |

## Common mistakes

- **`WHERE row_number() OVER (…) = 1`.** This is not allowed. Take a step with `WITH`.
- **Forgetting `PARTITION BY`.** Then there is only one winner for everything.
- **Forgetting the last `ORDER BY`.** The one in `OVER` calculates, and the one at the end sorts the result.

## Check yourself

1. What is the difference between `GROUP BY` and a window function?
2. What does `PARTITION BY` do?
3. How do you find the newest order of each customer?
4. What does `lag` give for the first row?

## Answers

1. `GROUP BY` squeezes the rows together. With a window function, all rows stay.
2. It divides the rows into groups, and the counting begins again in each group.
3. `row_number() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC)`, and then keep only number 1.
4. `NULL`, because there is no row before it.
