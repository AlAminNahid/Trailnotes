---
title: Adding data
reviewed: 2027-01-01
reviewEveryMonths: 12
---

The tables are ready, and now something goes in. The command is `INSERT`. At the end of this note, you load the complete coffee shop, and all the next notes work with it.

## Think of filling in a form

You write: which form, which fields, which answers. The answers must be in the same order as the fields.

## One row

```sql
CREATE TABLE guests (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  city text,
  points integer NOT NULL DEFAULT 0
);

INSERT INTO guests (name, city) VALUES ('Mina', 'Berlin');
```

- **`INSERT INTO guests`**: into this table.
- **`(name, city)`**: I fill in these columns.
- **`VALUES ('Mina', 'Berlin')`**: with these values, in the same order.

`id` and `points` are missing. The database fills them in itself.

## Several rows at once

```sql
INSERT INTO guests (name, city, points) VALUES
  ('Ali', 'Hamburg', 10),
  ('Sara', 'Berlin', 25),
  ('Tom', NULL, 0);

SELECT * FROM guests;
```

```text
INSERT 0 3
 id | name |  city   | points
----+------+---------+--------
  1 | Mina | Berlin  |      0
  2 | Ali  | Hamburg |     10
  3 | Sara | Berlin  |     25
  4 | Tom  |         |      0
(4 rows)
```

One command with a hundred rows is **much faster** than a hundred commands. Tom's city is `NULL`, which means "not known".

## Get the new id back

Your app often needs the number of the new row at once. `RETURNING` gives it to you:

```sql
INSERT INTO guests (name) VALUES ('Lena') RETURNING id, name;
```

```text
 id | name
----+------
  5 | Lena
(1 row)

INSERT 0 1
```

## An apostrophe in the text

Text stands in single quotation marks. What do you do with *O'Brien*? Write the apostrophe **twice**:

```sql
INSERT INTO guests (name) VALUES ('O''Brien') RETURNING name;
```

```text
  name
---------
 O'Brien
(1 row)

INSERT 0 1
```

In your app, a library does this for you. You will see that in *SQL injection and parameters*.

## What if it is already there?

Every email may exist only once. A second one gives an error:

```sql
CREATE TABLE newsletter (
  email text PRIMARY KEY,
  name  text NOT NULL
);
INSERT INTO newsletter VALUES ('mina@mail.com', 'Mina');
```

```sql
INSERT INTO newsletter VALUES ('mina@mail.com', 'Mina Berg');
```

```text
ERROR:  duplicate key value violates unique constraint "newsletter_pkey"
DETAIL:  Key (email)=(mina@mail.com) already exists.
```

Often you want: "Add it, and if it is there already, change it." This is called an **upsert** (from *update* and *insert*):

```sql
INSERT INTO newsletter (email, name) VALUES ('mina@mail.com', 'Mina Berg')
ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name;

SELECT * FROM newsletter;
```

```text
INSERT 0 1
     email     |   name
---------------+-----------
 mina@mail.com | Mina Berg
(1 row)
```

- **`ON CONFLICT (email)`**: if this email already exists …
- **`DO UPDATE SET …`**: … then change the row.
- **`EXCLUDED`** is the row that you wanted to add.

With `DO NOTHING`, the new row is simply ignored.

## The practice data

Now comes the whole coffee shop. Save this text as `cafe.sql`:

```sql
-- cafe.sql
DROP TABLE IF EXISTS order_items, orders, drinks, customers CASCADE;

CREATE TABLE customers (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name      text NOT NULL,
  email     text NOT NULL UNIQUE,
  city      text,
  joined_on date NOT NULL DEFAULT current_date
);

CREATE TABLE drinks (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name         text NOT NULL UNIQUE,
  category     text NOT NULL,
  price        numeric(6, 2) NOT NULL,
  is_available boolean NOT NULL DEFAULT true
);

CREATE TABLE orders (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer REFERENCES customers (id),
  ordered_at  timestamptz NOT NULL DEFAULT now(),
  status      text NOT NULL DEFAULT 'open'
);

CREATE TABLE order_items (
  order_id   integer NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  drink_id   integer NOT NULL REFERENCES drinks (id),
  quantity   integer NOT NULL,
  unit_price numeric(6, 2) NOT NULL,
  PRIMARY KEY (order_id, drink_id)
);

INSERT INTO customers (name, email, city, joined_on) VALUES
  ('Mina', 'mina@mail.com', 'Berlin',  '2026-11-02'),
  ('Ali',  'ali@mail.com',  'Hamburg', '2026-11-15'),
  ('Sara', 'sara@mail.com', 'Berlin',  '2026-12-01'),
  ('Tom',  'tom@mail.com',  NULL,      '2026-12-20'),
  ('Lena', 'lena@mail.com', 'Hamburg', '2027-01-03');

INSERT INTO drinks (name, category, price, is_available) VALUES
  ('Espresso',      'coffee', 2.00, true),
  ('Latte',         'coffee', 3.50, true),
  ('Cappuccino',    'coffee', 3.20, true),
  ('Green tea',     'tea',    2.80, true),
  ('Chai latte',    'tea',    3.80, true),
  ('Hot chocolate', 'other',  3.60, false);

INSERT INTO orders (customer_id, ordered_at, status) VALUES
  (1,    '2027-01-04 08:15+00', 'paid'),
  (2,    '2027-01-04 09:30+00', 'paid'),
  (1,    '2027-01-05 08:10+00', 'paid'),
  (NULL, '2027-01-05 12:45+00', 'paid'),
  (3,    '2027-01-05 15:20+00', 'cancelled'),
  (1,    '2027-01-06 08:20+00', 'paid'),
  (4,    '2027-01-06 10:05+00', 'paid'),
  (2,    '2027-01-07 09:00+00', 'open');

INSERT INTO order_items (order_id, drink_id, quantity, unit_price) VALUES
  (1, 2, 1, 3.50), (1, 1, 1, 2.00),
  (2, 3, 2, 3.20),
  (3, 2, 1, 3.50),
  (4, 4, 1, 2.80), (4, 5, 1, 3.80),
  (5, 2, 3, 3.50),
  (6, 2, 2, 3.50), (6, 5, 1, 3.80),
  (7, 1, 2, 2.00),
  (8, 3, 1, 3.20), (8, 2, 1, 3.50);
```

Load it in `psql` with `\i cafe.sql`. In a program with windows, or in the browser, copy the whole text and run it.

The first line deletes the old tables. So you can load the file **again at any time** and begin fresh. Never be afraid to break something!

You will understand the parts `REFERENCES` and `CASCADE` soon, in *Relationships and foreign keys*.

```text
customers ──< orders ──< order_items >── drinks
```

One customer has many orders. An order has many items, and each item belongs to one drink.

## Common mistakes

- **Leaving out the column names.** `INSERT INTO guests VALUES (…)` breaks as soon as somebody adds a column.
- **Double quotation marks for text.** Text needs single ones.
- **A hundred `INSERT`s in a loop.** Put the rows into one command.

## Check yourself

1. Why should you always write down the column names?
2. How do you get the new `id` back?
3. What does `ON CONFLICT … DO UPDATE` do?
4. How do you write the text `It's hot` in SQL?

## Answers

1. Then the command still works if the table gets another column later.
2. With `RETURNING id`.
3. If the row already exists, it is changed and not added again.
4. `'It''s hot'`, with two apostrophes.
