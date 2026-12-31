---
title: Patterns you will meet again
reviewed: 2027-01-01
reviewEveryMonths: 12
---

After a few projects, you notice that the same tasks come up again and again. Here are six of them with a proven solution.

## Think of building with bricks

You do not invent a new roof for every house. You know three kinds of roof and take the right one. These patterns are your roofs.

## 1. A list to choose from

An order has a status: open, paid, cancelled. If the column is only `text`, somebody will write `"payed"` one day. Two ways help:

```sql
CREATE TABLE orders_a (
  id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  status text NOT NULL DEFAULT 'open'
         CHECK (status IN ('open', 'paid', 'cancelled'))
);
```

This is good for a short list that hardly ever changes. If the list grows, or if each entry has its own properties (a colour, a text), take a **table**:

```sql
CREATE TABLE categories (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE,
  color text NOT NULL
);
```

(PostgreSQL also has its own type, `CREATE TYPE … AS ENUM`. Adding a value is easy, but removing one is laborious.)

## 2. Labels (tags)

An article can have many tags, and a tag belongs to many articles. This is many to many:

```sql
CREATE TABLE articles (id integer PRIMARY KEY, title text NOT NULL);
CREATE TABLE tags     (id integer PRIMARY KEY, name text NOT NULL UNIQUE);
CREATE TABLE article_tags (
  article_id integer NOT NULL REFERENCES articles (id) ON DELETE CASCADE,
  tag_id     integer NOT NULL REFERENCES tags (id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);
```

## 3. What was it like then?

A latte costs 3.50 today and 3.70 next month. There are two needs:

- **The invoice must keep its price.** Copy it into the row: `unit_price`.
- **You want to see how prices developed.** Give the price its own table:

```sql
CREATE TABLE drink_prices (
  drink_id   integer NOT NULL,
  price      numeric(6, 2) NOT NULL,
  valid_from date NOT NULL,
  PRIMARY KEY (drink_id, valid_from)
);
INSERT INTO drink_prices VALUES
  (2, 3.20, '2026-01-01'), (2, 3.50, '2026-09-01'), (2, 3.70, '2027-02-01');

-- What did drink 2 cost on 5 January 2027?
SELECT price FROM drink_prices
WHERE drink_id = 2 AND valid_from <= '2027-01-05'
ORDER BY valid_from DESC
LIMIT 1;
```

```text
CREATE TABLE
INSERT 0 3
 price
-------
  3.50
(1 row)
```

You never overwrite anything. You only add. So the future price can already be in there.

## 4. A tree

Comments with answers, folders in folders, categories with subcategories: the table points **to itself**:

```sql
CREATE TABLE comments (
  id        integer PRIMARY KEY,
  parent_id integer REFERENCES comments (id),
  body      text NOT NULL
);
INSERT INTO comments VALUES
  (1, NULL, 'Great latte!'), (2, 1, 'Yes!'), (3, 2, 'I agree'), (4, NULL, 'Open on Sunday?');

WITH RECURSIVE thread AS (
  SELECT id, body, 1 AS level FROM comments WHERE id = 1
  UNION ALL
  SELECT c.id, c.body, t.level + 1
  FROM comments c
  JOIN thread t ON c.parent_id = t.id
)
SELECT repeat('  ', level - 1) || body AS conversation FROM thread;
```

```text
CREATE TABLE
INSERT 0 4
 conversation
--------------
 Great latte!
   Yes!
     I agree
(3 rows)
```

`WITH RECURSIVE` begins with comment 1. Then it looks for the answers to it, then for the answers to those, until there are no more.

## 5. Who and when?

Two columns are useful in nearly every table:

```sql
created_at timestamptz NOT NULL DEFAULT now(),
updated_at timestamptz NOT NULL DEFAULT now()
```

If a customer asks "When did I order this?", you will be glad. `created_at` fills itself in. You must set `updated_at` with each change, or let a trigger do it. You will see one in *Views, functions and triggers*.

## 6. Several shops in one database

Your app is used by many companies, and nobody may see the data of the others. The simplest way: **each** table has a column with the owner:

```sql
CREATE TABLE menu_items (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shop_id integer NOT NULL,
  name    text NOT NULL,
  UNIQUE (shop_id, name)
);
```

`UNIQUE (shop_id, name)`: in the *same* shop, a name may exist only once. In another shop, it may exist again.

The danger: if you forget `WHERE shop_id = …` only once, a stranger sees everything. In *Users and permissions*, you will learn how the database itself can prevent this.

## Two patterns that you should avoid

**The table for everything:** `things (id, type, key, value)`. It looks flexible: everything fits in. But the database can check nothing any more, and each question needs five joins. If your fields really are different each time, take `jsonb`.

**A list in a text:** `tags = 'hot,milk,new'`. You cannot search it properly, count it or connect it.

## Common mistakes

- **`status` as free text.**
- **Overwriting old prices.**
- **Ten columns `tag1` … `tag10`.**

## Check yourself

1. When do you take `CHECK`, and when a table for a list?
2. How do you store answers to comments?
3. What does `UNIQUE (shop_id, name)` mean?
4. Why does an invoice have its own price?

## Answers

1. `CHECK` for a short, fixed list. A table if the list grows or if each entry has properties.
2. With a `parent_id` that points to the same table.
3. The combination may exist only once. The same name is allowed in another shop.
4. So that it stays right if the price of the drink changes later.
