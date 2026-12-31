---
title: JSON in a table
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Sometimes data look different every time. A coffee machine has *watts* and *pressure*, and a T-shirt has *size* and *colour*. For such cases, PostgreSQL has the type **`jsonb`**: a whole object in one column.

## Think of a drawer with a "Miscellaneous" compartment

Knives, forks and spoons have their fixed compartments. In the last one is everything else. That is practical. But if you throw **everything** into the last compartment, you no longer need the drawer.

## Saving

```sql
CREATE TABLE products (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name    text NOT NULL,
  price   numeric(8, 2) NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'
);

INSERT INTO products (name, price, details) VALUES
  ('Espresso machine', 299, '{"watts": 1350, "colors": ["black", "red"]}'),
  ('T-shirt',           19, '{"size": "M", "colors": ["white"]}'),
  ('Mug',                9, '{"size": "0.3 l", "material": {"name": "clay", "dishwasher": true}}');
```

Name and price are normal columns, because **every** product has them. Only what is different goes into `details`.

There is also the type `json`. It stores the plain text. `jsonb` stores it in a form that can be searched quickly. Always take `jsonb`.

## Reading

```sql
SELECT name,
       details ->> 'size'                     AS size,
       details -> 'colors' ->> 0              AS first_color,
       details -> 'material' ->> 'dishwasher' AS dishwasher
FROM products;
```

```text
       name       | size  | first_color | dishwasher
------------------+-------+-------------+------------
 Espresso machine |       | black       |
 T-shirt          | M     | white       |
 Mug              | 0.3 l |             | true
(3 rows)
```

- **`->`** gives you **JSON**. With it, you go deeper.
- **`->>`** gives you **text**. It comes at the end.

If the field does not exist, the result is `NULL`. There is no error.

## Searching

```sql
SELECT name FROM products WHERE details @> '{"colors": ["red"]}';
```

```text
       name
------------------
 Espresso machine
(1 row)
```

**`@>`** means "contains". The question is: "Does `details` contain a list `colors` with `red` in it?"

For numbers, you must convert, because `->>` always gives text:

```sql
SELECT name FROM products WHERE (details ->> 'watts')::integer > 1000;
```

```text
       name
------------------
 Espresso machine
(1 row)
```

## Changing a part

```sql
UPDATE products
SET details = details || '{"size": "L"}'
WHERE name = 'T-shirt'
RETURNING details;
```

```text
              details
------------------------------------
 {"size": "L", "colors": ["white"]}
(1 row)

UPDATE 1
```

`||` puts two objects together, and the right one wins. In JavaScript, this is `{ ...details, size: "L" }`. With `details - 'size'`, you remove a field.

## Making it fast

If you often search with `@>`, create a **GIN index**. It remembers which value is in which row:

```sql
CREATE INDEX products_details ON products USING gin (details);
```

## Building JSON from tables

The other direction is very useful for an API. One order with its items, as one object:

```sql
CREATE TABLE items (order_id integer, drink text, quantity integer);
INSERT INTO items VALUES (7, 'Latte', 2), (7, 'Espresso', 1);

SELECT jsonb_build_object(
         'order', order_id,
         'items', jsonb_agg(jsonb_build_object('drink', drink, 'quantity', quantity))
       ) AS answer
FROM items
GROUP BY order_id;
```

```text
CREATE TABLE
INSERT 0 2
                                              answer
--------------------------------------------------------------------------------------------------
 {"items": [{"drink": "Latte", "quantity": 2}, {"drink": "Espresso", "quantity": 1}], "order": 7}
(1 row)
```

`jsonb_agg` makes a list out of several rows.

## When `jsonb`, and when a column?

| Question | Answer |
| --- | --- |
| Do **all** rows have this field? | Column |
| Do you filter, sort or calculate with it often? | Column |
| Should the database check it? | Column |
| Does it point to another table? | Column with a foreign key |
| Is it different for each product? | `jsonb` |
| Is it an answer from another service that you only want to keep? | `jsonb` |
| Are these settings that you always read as a whole? | `jsonb` |

## Common mistakes

- **Everything into one column `data`.** Then you have no `NOT NULL`, no foreign keys, and typing mistakes in the names of fields.
- **`->` and `->>` mixed up.** `details -> 'size' = 'M'` gives an error. You are comparing JSON with text.
- **Lists that grow for ever**, such as all the comments of an article. With each change, the whole value is written again. Take a table.

## Check yourself

1. What is the difference between `->` and `->>`?
2. What does `details @> '{"size": "M"}'` ask?
3. Should the price of a product be in `jsonb`?
4. What happens if you ask for a field that does not exist?

## Answers

1. `->` gives JSON back, and `->>` gives text.
2. Whether `details` contains the field `size` with the value `M`.
3. No. Every product has a price, and you calculate and sort with it.
4. You get `NULL`.
