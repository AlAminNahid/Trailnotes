---
title: Views, functions and triggers
reviewed: 2027-01-01
reviewEveryMonths: 12
---

The database can do more than store. You can save a query under a name, write small programs, and let something happen automatically. All of it is useful in small doses.

## Think of kitchen helpers

- A **view** is a window: you always see the current state, neatly arranged.
- A **function** is a kitchen machine: you put something in, press the button, and something comes out.
- A **trigger** is a motion sensor: when somebody comes in, the light goes on by itself.

## View: a query with a name

```sql
CREATE VIEW order_overview AS
SELECT o.id, COALESCE(c.name, 'Walk-in') AS customer, o.status,
       sum(i.quantity * i.unit_price) AS total
FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id
JOIN order_items i    ON i.order_id = o.id
GROUP BY o.id, c.name;

SELECT * FROM order_overview WHERE status <> 'paid' ORDER BY id;
```

```text
CREATE VIEW
 id | customer |  status   | total
----+----------+-----------+-------
  5 | Sara     | cancelled | 10.50
  8 | Ali      | open      |  6.70
(2 rows)
```

You use it like a table. But it stores **nothing**. With each question, the query behind it runs anew, so it is always up to date.

What is it good for?

- You write a complicated join only **once**.
- You show some people only certain columns.

## Materialized view: a photo

If the query takes 20 seconds, you do not want to run it every time. A **materialized view** saves the result:

```sql
CREATE MATERIALIZED VIEW daily_sales AS
SELECT o.ordered_at::date AS day, sum(i.quantity * i.unit_price) AS total
FROM orders o
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'paid'
GROUP BY day;

UPDATE orders SET status = 'paid' WHERE id = 8;
SELECT count(*) AS days_before FROM daily_sales;
REFRESH MATERIALIZED VIEW daily_sales;
SELECT count(*) AS days_after FROM daily_sales;
```

```text
SELECT 3
UPDATE 1
 days_before
-------------
           3
(1 row)

REFRESH MATERIALIZED VIEW
 days_after
------------
          4
(1 row)
```

It is a photo: fast to look at, but old until you take a new one with `REFRESH`. That is ideal for reports that are allowed to be an hour old.

## Function

```sql
CREATE FUNCTION price_with_tax(price numeric, percent numeric DEFAULT 19)
RETURNS numeric
LANGUAGE sql
IMMUTABLE
RETURN round(price * (1 + percent / 100), 2);

SELECT name, price, price_with_tax(price) AS with_19, price_with_tax(price, 7) AS with_7
FROM drinks
WHERE id <= 2;
```

```text
CREATE FUNCTION
   name   | price | with_19 | with_7
----------+-------+---------+--------
 Espresso |  2.00 |    2.38 |   2.14
 Latte    |  3.50 |    4.17 |   3.75
(2 rows)
```

`IMMUTABLE` promises: the same input always gives the same output.

## Trigger: something happens automatically

`updated_at` should always show the last change. You could set it in each `UPDATE`, and forget it once. Better:

```sql
ALTER TABLE drinks ADD COLUMN updated_at timestamptz NOT NULL DEFAULT '2026-01-01';

CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER drinks_updated
BEFORE UPDATE ON drinks
FOR EACH ROW EXECUTE FUNCTION set_updated_at();

UPDATE drinks SET price = 3.60 WHERE name = 'Latte';
SELECT name, updated_at > '2026-01-01' AS was_changed FROM drinks WHERE id <= 2 ORDER BY id;
```

```text
ALTER TABLE
CREATE FUNCTION
CREATE TRIGGER
UPDATE 1
   name   | was_changed
----------+-------------
 Espresso | f
 Latte    | t
(2 rows)
```

Go through it slowly:

- **`$$ … $$`** are only quotation marks for long texts.
- **`plpgsql`** is the programming language of PostgreSQL, with `IF`, loops and variables.
- **`NEW`** is the row as it is about to be saved. There is also **`OLD`**, the row before.
- **`BEFORE UPDATE … FOR EACH ROW`**: before each change, for each row.

A second typical use is a **logbook**: who changed which price, and when?

## A column that calculates itself

For this you need no trigger:

```sql
CREATE TABLE boxes (
  width  numeric NOT NULL,
  height numeric NOT NULL,
  area   numeric GENERATED ALWAYS AS (width * height)
);
INSERT INTO boxes (width, height) VALUES (3, 4);
SELECT * FROM boxes;
```

```text
CREATE TABLE
INSERT 0 1
 width | height | area
-------+--------+------
     3 |      4 |   12
(1 row)
```

Since version 18, `area` is calculated when reading. If you write `STORED` behind it, it is saved.

## Into the database or into the app?

| Task | Where? |
| --- | --- |
| `updated_at`, a logbook | Trigger |
| A frequent join | View |
| A heavy report | Materialized view |
| "Send an email", "Give a discount on birthdays" | **App** |

Triggers are **invisible**. A new colleague sees an `UPDATE`, and suddenly something changes in a different table. Nobody finds that quickly. So keep the rules of your business in the app, where they are tested and in Git.

## Common mistakes

- **A trigger that starts a trigger that starts a trigger.**
- **Views on views on views.** At some time it gets slow, and nobody knows why.
- **Forgetting `REFRESH`.** The report shows last week.
- **Functions that are not in Git.** They belong into migrations, as everything does.

## Check yourself

1. Does a normal view store data?
2. When do you take a materialized view?
3. What is `NEW` in a trigger?
4. Why should you use triggers sparingly?

## Answers

1. No. The query runs anew each time.
2. When a query is slow and the result may be a little old.
3. The row as it is about to be saved.
4. They work invisibly. Others do not see why something changes.
