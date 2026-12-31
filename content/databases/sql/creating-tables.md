---
title: Creating tables
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Before you can store something, the database must know what it looks like. You describe a table once, and from then on the database checks every row.

## Think of an empty form

Somebody designs a form: name here, date of birth there, signature required. Later, a thousand people fill it in. You design the form now.

## Your first table

```sql
CREATE TABLE drinks (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL,
  category text NOT NULL,
  price    numeric(6, 2) NOT NULL
);
```

```text
CREATE TABLE
```

Each line in the brackets is one column: **name, type, rules**. The lines are separated by commas. After the **last** one, there is no comma.

| Part | Meaning |
| --- | --- |
| `integer` | A whole number |
| `GENERATED ALWAYS AS IDENTITY` | The database counts by itself: 1, 2, 3 … |
| `PRIMARY KEY` | This column says exactly which row is meant |
| `text` | Text of any length |
| `numeric(6, 2)` | A number with 2 places after the point, exact. Right for money |
| `NOT NULL` | This field must be filled in |

## Look at it

Put one drink in and read it again. The next notes explain both commands properly:

```sql
INSERT INTO drinks (name, category, price) VALUES ('Latte', 'coffee', 3.50);
SELECT * FROM drinks;
```

```text
INSERT 0 1
 id | name  | category | price
----+-------+----------+-------
  1 | Latte | coffee   |  3.50
(1 row)
```

You never wrote an `id`. The database gave the number 1 itself.

## The database checks

Try to leave out the price:

```sql
INSERT INTO drinks (name, category) VALUES ('Mystery drink', 'coffee');
```

```text
ERROR:  null value in column "price" of relation "drinks" violates not-null constraint
DETAIL:  Failing row contains (2, Mystery drink, coffee, null).
```

Read the message slowly: "The column `price` is empty, but this is not allowed." The row was not saved. This is not annoying, this is good. A wrong value never even gets into your data.

## More rules

```sql
CREATE TABLE customers (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name      text NOT NULL,
  email     text NOT NULL UNIQUE,
  city      text,
  joined_on date NOT NULL DEFAULT current_date
);
```

- **`UNIQUE`**: no two customers may have the same email.
- **`city text`** without `NOT NULL`: this field may stay empty.
- **`DEFAULT current_date`**: if you write nothing, today's date is used.

## Changing a table

Real apps grow. With `ALTER TABLE`, you change a table that already exists. The data stay:

```sql
ALTER TABLE drinks ADD COLUMN is_available boolean NOT NULL DEFAULT true;
ALTER TABLE drinks RENAME COLUMN category TO kind;
SELECT * FROM drinks;
```

```text
ALTER TABLE
ALTER TABLE
 id | name  |  kind  | price | is_available
----+-------+--------+-------+--------------
  1 | Latte | coffee |  3.50 | t
(1 row)
```

The new column needs a `DEFAULT` here. Otherwise the database would not know what to write into the latte's row.

## Deleting a table

```sql
DROP TABLE customers;
```

The table **and everything in it** is gone, without asking. There is no recycle bin.

```sql
DROP TABLE IF EXISTS customers;
```

With `IF EXISTS`, there is no error if the table is already gone.

## Good names

- **Small letters with underscores:** `joined_on`, not `joinedOn`. PostgreSQL turns everything without quotation marks into small letters.
- **Tables in the plural:** `drinks`, `orders`.
- **Not `user` or `order`.** These are words of SQL itself. `users` and `orders` are fine.

## Do you know `serial`?

In older examples, you see `id serial PRIMARY KEY`. It does nearly the same. `GENERATED ALWAYS AS IDENTITY` is the standard today, and it also stops you from writing an id by accident.

## Common mistakes

- **A comma after the last column.** Then you get `syntax error at or near ")"`.
- **Forgetting `NOT NULL`.** Without it, every column may be empty. Decide for each one.
- **`DROP TABLE` in the wrong database.** Look at the name in front of the cursor first.

## Check yourself

1. What does `NOT NULL` do?
2. Who gives out the number for `id`?
3. How do you add a column to a table that already has data?
4. What is the difference between `DROP TABLE x` and `DROP TABLE IF EXISTS x`?

## Answers

1. The field must have a value. Otherwise the row is refused.
2. The database, because of `GENERATED ALWAYS AS IDENTITY`.
3. With `ALTER TABLE … ADD COLUMN`. If it is `NOT NULL`, it needs a `DEFAULT`.
4. The first one gives an error if the table does not exist. The second one does nothing then.
