---
title: 'LEFT JOIN: keep everything on the left'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

"Show me **all** customers and their orders, even those who have never ordered." A normal `JOIN` drops Lena. `LEFT JOIN` keeps her.

## Think of a class trip

The teacher has the list of all children, and next to it the permission slips. For each child, they look for the slip. If there is none, the child stays on the list, with an empty field. That is exactly how they see who is still missing.

## The difference

```sql
SELECT c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
ORDER BY c.id, o.id;
```

```text
 name | order_id
------+----------
 Mina |        1
 Mina |        3
 Mina |        6
 Ali  |        2
 Ali  |        8
 Sara |        5
 Tom  |        7
 Lena |
(8 rows)
```

Lena is there, and her `order_id` is empty (`NULL`). The **left** table is the one after `FROM`. All of its rows stay.

| | Rows without a partner |
| --- | --- |
| `JOIN` | disappear |
| `LEFT JOIN` | stay, with empty fields on the right |
| `RIGHT JOIN` | the other way round. Hardly anybody uses it: just swap the tables |
| `FULL JOIN` | both sides stay |

## Finding what is missing

This is the most useful trick with `LEFT JOIN`. Which drinks has nobody ever ordered?

```sql
SELECT d.name
FROM drinks d
LEFT JOIN order_items i ON i.drink_id = d.id
WHERE i.drink_id IS NULL;
```

```text
     name
---------------
 Hot chocolate
(1 row)
```

First all drinks stay in. Then you keep only those that found **no** partner.

## Counting with zero

How many orders does each customer have?

```sql
SELECT c.name, count(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY orders DESC, c.name;
```

```text
 name | orders
------+--------
 Mina |      3
 Ali  |      2
 Sara |      1
 Tom  |      1
 Lena |      0
(5 rows)
```

Important: **`count(o.id)`** and not `count(*)`. Lena has one row, but it is empty on the right. `count(*)` would count this row and say 1.

## The big trap: `WHERE` takes it away again

You want all customers with their **paid** orders:

```sql
SELECT c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
ORDER BY c.id, o.id;
```

```text
 name | order_id
------+----------
 Mina |        1
 Mina |        3
 Mina |        6
 Ali  |        2
 Tom  |        7
(5 rows)
```

Sara and Lena are gone! In Lena's row, `o.status` is empty, and "empty equals paid" is not true. So `WHERE` throws her out.

The condition for the right table belongs into **`ON`**:

```sql
SELECT c.name, o.id AS order_id
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
ORDER BY c.id, o.id;
```

```text
 name | order_id
------+----------
 Mina |        1
 Mina |        3
 Mina |        6
 Ali  |        2
 Sara |
 Tom  |        7
 Lena |
(7 rows)
```

Now it means: "Look for a paid order as a partner. If there is none, the customer stays anyway."

## Showing zero and not empty

```sql
SELECT d.name, COALESCE(sum(i.quantity), 0) AS sold
FROM drinks d
LEFT JOIN order_items i ON i.drink_id = d.id
GROUP BY d.id, d.name
ORDER BY sold DESC, d.name;
```

```text
     name      | sold
---------------+------
 Latte         |    8
 Cappuccino    |    3
 Espresso      |    3
 Chai latte    |    2
 Green tea     |    1
 Hot chocolate |    0
(6 rows)
```

`sum` over nothing is `NULL`. `COALESCE` makes a zero from it.

(The three lattes of the cancelled order are counted too. How would you leave them out? You will need this in the first project.)

## A table with itself

You can also join a table with itself, if you give it two names. Who comes from the same city?

```sql
SELECT a.name AS first, b.name AS second, a.city
FROM customers a
JOIN customers b ON b.city = a.city AND a.id < b.id
ORDER BY a.city;
```

```text
 first | second |  city
-------+--------+---------
 Mina  | Sara   | Berlin
 Ali   | Lena   | Hamburg
(2 rows)
```

`a.id < b.id` makes sure that nobody is paired with themselves, and that each pair appears only once.

## Common mistakes

- **A condition on the right table in `WHERE`.** Then your `LEFT JOIN` becomes a normal `JOIN`.
- **`count(*)` with `LEFT JOIN`.** Zero becomes one.
- **`LEFT JOIN` everywhere, to be safe.** If there is always a partner, `JOIN` is clearer.

## Check yourself

1. Which rows stay with a `LEFT JOIN`?
2. How do you find customers without an order?
3. Why `count(o.id)` and not `count(*)`?
4. Where does the condition for the right table belong?

## Answers

1. All rows of the left table, even without a partner.
2. `LEFT JOIN orders o ON … WHERE o.id IS NULL`.
3. `count(*)` also counts the row that is empty on the right.
4. Into `ON`, if you want to keep all the rows of the left table.
