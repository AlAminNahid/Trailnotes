---
title: 'Joins: putting tables together'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

You split everything neatly into tables. Now you want to see the order **with** the name of the customer. A `JOIN` puts the rows back together.

## Think of two lists on the table

On the left there are orders with customer numbers, and on the right there is the list of customers. You put your finger on number 1 on the left, look for number 1 on the right, and write both down side by side. That is a join.

## The first join

```sql
SELECT orders.id, customers.name, orders.status
FROM orders
JOIN customers ON customers.id = orders.customer_id
ORDER BY orders.id;
```

```text
 id | name |  status
----+------+-----------
  1 | Mina | paid
  2 | Ali  | paid
  3 | Mina | paid
  5 | Sara | cancelled
  6 | Mina | paid
  7 | Tom  | paid
  8 | Ali  | open
(7 rows)
```

- **`JOIN customers`**: take this table too.
- **`ON …`**: these rows belong together, namely when the numbers match.

As both tables have a column `id`, you write the table in front: `orders.id`.

Do you see what is missing? Order 4 has no customer, so there is no partner. A normal `JOIN` shows only rows that have a **partner on both sides**.

## Short names

Nobody wants to write `customers` ten times. Give the tables short names:

```sql
SELECT o.id, c.name, o.status
FROM orders o
JOIN customers c ON c.id = o.customer_id
WHERE o.status = 'open';
```

```text
 id | name | status
----+------+--------
  8 | Ali  | open
(1 row)
```

`orders o` means: "I call it `o` here." It is the same query, only shorter.

## Three tables and more

What did each order contain? The way goes through the table in between:

```sql
SELECT o.id, d.name, i.quantity, i.unit_price
FROM orders o
JOIN order_items i ON i.order_id = o.id
JOIN drinks d      ON d.id = i.drink_id
WHERE o.id <= 4
ORDER BY o.id, d.name;
```

```text
 id |    name    | quantity | unit_price
----+------------+----------+------------
  1 | Espresso   |        1 |       2.00
  1 | Latte      |        1 |       3.50
  2 | Cappuccino |        2 |       3.20
  3 | Latte      |        1 |       3.50
  4 | Chai latte |        1 |       3.80
  4 | Green tea  |        1 |       2.80
(6 rows)
```

Build it **step by step**: first two tables, look at the result, then the next one. After each `JOIN`, you have one big table to which you can add the next.

Order 1 appears twice now, because it has two items. That is right: there is one row per *item*.

## Join and group

How much did each customer spend?

```sql
SELECT c.name, count(DISTINCT o.id) AS orders, sum(i.quantity * i.unit_price) AS total
FROM customers c
JOIN orders o      ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY total DESC;
```

```text
 name | orders | total
------+--------+-------
 Mina |      3 | 19.80
 Ali  |      1 |  6.40
 Tom  |      1 |  4.00
(3 rows)
```

This is the most typical query of all: **join, filter, group, sort**. If you understand it, you have come a long way.

Two details:

- **`count(DISTINCT o.id)`**: after the join, there is one row per item. Without `DISTINCT`, you would count items and not orders.
- **`GROUP BY c.id, c.name`**: by the `id` too, because two customers could have the same name.

## The trap: suddenly too many rows

If you forget the `ON` condition or write it wrongly, every row is combined with every other one:

```sql
SELECT count(*) FROM orders CROSS JOIN customers;
```

```text
 count
-------
    40
(1 row)
```

8 orders times 5 customers gives 40 rows. With real tables, it is billions. If your numbers are far too big, look at your `ON` conditions first.

## `ON` or `WHERE`?

- **`ON`** says how the tables belong **together**.
- **`WHERE`** says which rows you **want to see**.

## Common mistakes

- **"column reference "id" is ambiguous".** Both tables have an `id`. Write the table in front.
- **Counting after a join without `DISTINCT`.**
- **A sum that is doubled.** You joined a second table that has several rows per order. Look at the rows without `GROUP BY` first.
- **Writing everything at once.** Join one table after the other, and look each time.

## Check yourself

1. What does `ON` say?
2. Why is order 4 missing in the first example?
3. Why do you write `count(DISTINCT o.id)`?
4. How do you get from `orders` to the names of the drinks?

## Answers

1. Which rows of the two tables belong together.
2. It has no customer, so it has no partner in the other table.
3. After the join, one order can appear in several rows.
4. Through `order_items`: first `orders` to `order_items`, then to `drinks`.
