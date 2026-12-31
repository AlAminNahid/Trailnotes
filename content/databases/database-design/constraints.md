---
title: 'Constraints: rules in the database'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

A **constraint** is a rule that the database enforces. No matter who writes, whether your app, a colleague with `psql` or an import at night: wrong data do not get in.

## Think of a coin slot

A vending machine accepts only real coins. The button may be painted in any colour, the wrong coin falls through. Constraints are the coin slot, and your app is only the paint.

## The five kinds

| Constraint | Says |
| --- | --- |
| `NOT NULL` | Must be filled in |
| `UNIQUE` | May exist only once |
| `PRIMARY KEY` | Both together: the id of the row |
| `REFERENCES` | Must exist in the other table |
| `CHECK` | A condition of your own must be true |

You know the first four already. Now comes the most flexible one.

## `CHECK`: your own rule

```sql
CREATE TABLE products (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name       text NOT NULL CHECK (length(trim(name)) > 0),
  price      numeric(8, 2) NOT NULL CHECK (price >= 0),
  sale_price numeric(8, 2),
  stock      integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  CONSTRAINT sale_is_cheaper CHECK (sale_price < price)
);
```

- The name may not consist only of spaces.
- The price and the stock may not be negative.
- `sale_is_cheaper` compares **two columns**. It has a name of its own, so that the error message is clear.

```sql
INSERT INTO products (name, price, sale_price) VALUES ('Mug', 10, 12);
```

```text
ERROR:  new row for relation "products" violates check constraint "sale_is_cheaper"
DETAIL:  Failing row contains (1, Mug, 10.00, 12.00, 0).
```

And what if `sale_price` is empty? Then the answer is "unknown", and `CHECK` lets this through. Only a clear **false** is refused.

## A strong example: never sell too much

There is one mug left. Two people click "Buy" at the same second. With `CHECK (stock >= 0)`, this can never go wrong:

```sql
INSERT INTO products (name, price, stock) VALUES ('Last mug', 10, 1);
UPDATE products SET stock = stock - 1 WHERE name = 'Last mug';
```

```text
INSERT 0 1
UPDATE 1
```

```sql
UPDATE products SET stock = stock - 1 WHERE name = 'Last mug';
```

```text
ERROR:  new row for relation "products" violates check constraint "products_stock_check"
DETAIL:  Failing row contains (2, Last mug, 10.00, null, -1).
```

The second person gets an error, and your app says: "Sorry, sold out."

## `UNIQUE` over several columns

```sql
CREATE TABLE reviews (
  product_id  integer NOT NULL,
  customer_id integer NOT NULL,
  stars       integer NOT NULL CHECK (stars BETWEEN 1 AND 5),
  UNIQUE (product_id, customer_id)
);
```

Each customer can review many products, but each product only once.

## `UNIQUE` only for some rows

"Every customer may have only one **open** cart." Finished ones may exist many times:

```sql
CREATE TABLE carts (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer NOT NULL,
  is_open     boolean NOT NULL DEFAULT true
);
CREATE UNIQUE INDEX one_open_cart ON carts (customer_id) WHERE is_open;
```

You have seen this already with the library: a book can be lent out only once at a time.

## Email: big and small letters

For `UNIQUE`, `Mina@mail.com` and `mina@mail.com` are two different texts. So put the rule on the small version:

```sql
CREATE TABLE users (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL
);
CREATE UNIQUE INDEX users_email_once ON users (lower(email));
INSERT INTO users (email) VALUES ('Mina@mail.com');
```

```sql
INSERT INTO users (email) VALUES ('mina@mail.com');
```

```text
ERROR:  duplicate key value violates unique constraint "users_email_once"
DETAIL:  Key (lower(email))=(mina@mail.com) already exists.
```

## No overlapping reservations

"A room may not be booked twice at the same time." PostgreSQL can do even this:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE room_bookings (
  room   integer NOT NULL,
  during tstzrange NOT NULL,
  EXCLUDE USING gist (room WITH =, during WITH &&)
);
INSERT INTO room_bookings VALUES (1, '[2027-01-05 10:00+00, 2027-01-05 12:00+00)');
```

```sql
INSERT INTO room_bookings VALUES (1, '[2027-01-05 11:00+00, 2027-01-05 13:00+00)');
```

```text
ERROR:  conflicting key value violates exclusion constraint "room_bookings_room_during_excl"
DETAIL:  Key (room, during)=(1, ["2027-01-05 11:00:00+00","2027-01-05 13:00:00+00")) conflicts with existing key (room, during)=(1, ["2027-01-05 10:00:00+00","2027-01-05 12:00:00+00")).
```

In words: "Forbid two rows with the same room (`=`) and periods that overlap (`&&`)." You do not have to remember the syntax. Remember only that it **exists**.

## A new rule for an old table

```sql
ALTER TABLE drinks ADD CONSTRAINT price_not_negative CHECK (price >= 0);
```

If there is already a row that breaks the rule, you get an error. Clean up first, then add the rule.

## Check in the app too?

Yes, **both**:

- **The app** gives friendly messages, immediately: "Please enter your name."
- **The database** is the last guard, even if the app has a bug.

## Common mistakes

- **Trusting only the app.** One forgotten check, and the wrong data are in there for years.
- **First asking "Does this email exist?" and then adding it.** In between, somebody else can be faster. Only `UNIQUE` is safe.
- **Rules that will change soon.** "A latte costs at most 5 euros" does not belong into the database.

## Check yourself

1. What does `CHECK (stock >= 0)` prevent?
2. How do you say "each customer may review a product only once"?
3. Does a `CHECK` refuse a `NULL`?
4. Why is a check in the app not enough?

## Answers

1. That the stock becomes negative, so you never sell more than you have.
2. `UNIQUE (product_id, customer_id)`.
3. No. If you do not want `NULL`, you also need `NOT NULL`.
4. The app can have bugs, others write to the database too, and two people can be there at the same moment.
