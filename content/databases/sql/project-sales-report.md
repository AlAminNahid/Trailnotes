---
title: 'Project: coffee shop sales report'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

The boss of Bean & Cup comes to you: "I don't know which drinks go well, and who our best guests are." You answer with SQL.

## What you practise

`JOIN`, `LEFT JOIN`, `GROUP BY`, `FILTER`, `CASE`, `WITH` and window functions.

## Preparation

Load `cafe.sql` from *Adding data*. **One rule for all questions:** only orders with the status `paid` count as sold.

## The questions

1. How many orders are paid, open and cancelled? (One row, three numbers)
2. What is the total turnover?
3. How many of **each** drink were sold? Drinks that nobody bought must appear with 0.
4. What is the turnover per day?
5. Which customers are the best? Name, number of orders, total. Orders without a customer should appear as "Walk-in".
6. When do people come: before 9, from 9 to 12, or later?
7. For each day, which drink brought in the most money?
8. How big is the share of each category in the turnover, in percent?

## Plan first

For each question, write down three things on paper **before** you type:

1. Which tables do I need?
2. What is one row in the result? (One drink? One day?)
3. What must I leave out?

Example for question 3: I need `drinks`, `order_items` and `orders`. One row is one drink. I leave out unpaid orders, but **not** drinks without a sale. So a `LEFT JOIN` begins with `drinks`.

## Hints

- **Question 3** is the most difficult. If you write `WHERE o.status = 'paid'`, the hot chocolate disappears. Calculate the paid items in a `WITH` step first, and then join them with `LEFT JOIN`.
- **Question 5:** `COALESCE(c.name, 'Walk-in')`.
- **Question 7:** `row_number()` per day.
- **Question 8:** `sum(sum(x)) OVER ()`. An empty `OVER ()` means "everything".

## One solution

Try it yourself first! It is quite normal if your query looks different. Only the numbers must match.

**A helper first.** Nearly every question needs the paid items. A **view** is a saved query with a name. You use it like a table:

```sql
CREATE VIEW paid_items AS
SELECT o.id AS order_id, o.customer_id, o.ordered_at,
       i.drink_id, i.quantity, i.quantity * i.unit_price AS total
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'paid';
```

**1. Paid, open, cancelled**

```sql
SELECT count(*) FILTER (WHERE status = 'paid')      AS paid,
       count(*) FILTER (WHERE status = 'open')      AS open,
       count(*) FILTER (WHERE status = 'cancelled') AS cancelled
FROM orders;
```

```text
 paid | open | cancelled
------+------+-----------
    6 |    1 |         1
(1 row)
```

**2. Turnover**

```sql
SELECT sum(total) AS turnover FROM paid_items;
```

```text
 turnover
----------
    36.80
(1 row)
```

**3. Sold per drink**

```sql
SELECT d.name, COALESCE(sum(p.quantity), 0) AS sold
FROM drinks d
LEFT JOIN paid_items p ON p.drink_id = d.id
GROUP BY d.id, d.name
ORDER BY sold DESC, d.name;
```

```text
     name      | sold
---------------+------
 Latte         |    4
 Espresso      |    3
 Cappuccino    |    2
 Chai latte    |    2
 Green tea     |    1
 Hot chocolate |    0
(6 rows)
```

**4. Turnover per day**

```sql
SELECT ordered_at::date AS day, count(DISTINCT order_id) AS orders, sum(total) AS turnover
FROM paid_items
GROUP BY day
ORDER BY day;
```

```text
    day     | orders | turnover
------------+--------+----------
 2027-01-04 |      2 |    11.90
 2027-01-05 |      2 |    10.10
 2027-01-06 |      2 |    14.80
(3 rows)
```

**5. The best customers**

```sql
SELECT COALESCE(c.name, 'Walk-in') AS customer,
       count(DISTINCT p.order_id) AS orders,
       sum(p.total) AS total
FROM paid_items p
LEFT JOIN customers c ON c.id = p.customer_id
GROUP BY c.id, c.name
ORDER BY total DESC, customer;
```

```text
 customer | orders | total
----------+--------+-------
 Mina     |      3 | 19.80
 Walk-in  |      1 |  6.60
 Ali      |      1 |  6.40
 Tom      |      1 |  4.00
(4 rows)
```

**6. The time of day**

```sql
SELECT CASE
         WHEN extract(hour FROM ordered_at) < 9 THEN '1 before 9'
         WHEN extract(hour FROM ordered_at) < 12 THEN '2 from 9 to 12'
         ELSE '3 later'
       END AS time_of_day,
       count(*) AS orders
FROM orders
WHERE status = 'paid'
GROUP BY time_of_day
ORDER BY time_of_day;
```

```text
  time_of_day   | orders
----------------+--------
 1 before 9     |      3
 2 from 9 to 12 |      2
 3 later        |      1
(3 rows)
```

(If you live in another time zone, your numbers can be different here. Write `SET timezone = 'UTC';` first.)

**7. The best drink of each day**

```sql
WITH per_day AS (
  SELECT ordered_at::date AS day, drink_id, sum(total) AS turnover,
         row_number() OVER (
           PARTITION BY ordered_at::date
           ORDER BY sum(total) DESC, drink_id
         ) AS place
  FROM paid_items
  GROUP BY day, drink_id
)
SELECT p.day, d.name, p.turnover
FROM per_day p
JOIN drinks d ON d.id = p.drink_id
WHERE p.place = 1
ORDER BY p.day;
```

```text
    day     |    name    | turnover
------------+------------+----------
 2027-01-04 | Cappuccino |     6.40
 2027-01-05 | Chai latte |     3.80
 2027-01-06 | Latte      |     7.00
(3 rows)
```

**8. Share of each category**

```sql
SELECT d.category, sum(p.total) AS turnover,
       round(100 * sum(p.total) / sum(sum(p.total)) OVER (), 1) AS percent
FROM paid_items p
JOIN drinks d ON d.id = p.drink_id
GROUP BY d.category
ORDER BY turnover DESC;
```

```text
 category | turnover | percent
----------+----------+---------
 coffee   |    26.40 |    71.7
 tea      |    10.40 |    28.3
(2 rows)
```

## Look at it again

**Do the numbers fit together?** The days from question 4 must add up to the turnover from question 2. So must the customers from question 5. Always check a report like this. If the sums are different, a join has lost or doubled rows.

## Checklist

- [ ] The turnover is 36.80 in questions 2, 4, 5 and 8.
- [ ] The hot chocolate appears with 0.
- [ ] The cancelled order is counted nowhere.
- [ ] The percentages add up to 100. (The category "other" is missing, because nobody bought it.)

## Make it better

- Add ten new orders, and look at the report again.
- How much does a paid order bring on average?
- Which two drinks are often bought **together**? (Join `order_items` with itself.)
