---
title: 'Normalization: each fact once'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

**Normalization** sounds like mathematics, but the idea fits into one sentence: **store each fact in exactly one place.**

## Think of your telephone number

You write your new number on ten notes and stick them all over the house. When it changes, you must find all ten. You will forget one. If there is only one note, on the fridge, and everybody looks there, it is always right.

## A bad table

```sql
CREATE TABLE sales_list (
  order_id       integer,
  customer       text,
  customer_email text,
  items          text,
  barista        text,
  barista_phone  text
);
INSERT INTO sales_list VALUES
  (1, 'Mina', 'mina@mail.com', 'Latte, Espresso', 'Jo',  '555-01'),
  (2, 'Ali',  'ali@mail.com',  'Cappuccino',      'Jo',  '555-01'),
  (3, 'Mina', 'mina@mail.com', 'Latte',           'Kim', '555-02');
```

It looks practical: everything is in one place. But three kinds of trouble are waiting:

- **Changing:** Jo gets a new number. You must change it in two rows. If you forget one, which one is right?
- **Adding:** a new barista starts today. Where do you write their number? There is no order yet.
- **Deleting:** you delete order 3. Now Kim's number is gone too.

All three have the same cause: **several facts about different things in one table.**

## Three steps to a clean table

### Step 1: only one value per cell

`'Latte, Espresso'` is two values. How many lattes did you sell? You would have to take texts apart. So each item gets its own row, in its own table.

(In books, this is called the *first normal form*, 1NF.)

### Step 2: each column depends on the **whole** key

Look at this table with the key `(order_id, drink_id)`:

```text
 order_id | drink_id | quantity | drink_name
```

`quantity` depends on both: *this* drink in *this* order. But `drink_name` depends only on `drink_id`. It belongs into `drinks`.

(Second normal form, 2NF.)

### Step 3: no column depends on another normal column

```text
 order_id | barista_id | barista_phone
```

The phone does not depend on the order. It depends on the barista. So it belongs into `baristas`.

(Third normal form, 3NF.)

## A sentence to remember

> Every column tells you something about **the key, the whole key, and nothing but the key**.

For each column, ask: "Is this a fact about *this row*, or really about something else?"

## The clean version

```sql
CREATE TABLE customers (id integer PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE);
CREATE TABLE baristas  (id integer PRIMARY KEY, name text NOT NULL, phone text NOT NULL);
CREATE TABLE drinks    (id integer PRIMARY KEY, name text NOT NULL UNIQUE);
CREATE TABLE orders (
  id          integer PRIMARY KEY,
  customer_id integer NOT NULL REFERENCES customers (id),
  barista_id  integer NOT NULL REFERENCES baristas (id)
);
CREATE TABLE order_items (
  order_id integer NOT NULL REFERENCES orders (id),
  drink_id integer NOT NULL REFERENCES drinks (id),
  PRIMARY KEY (order_id, drink_id)
);
```

Jo's number is in one place now. A new barista needs no order. And if you delete an order, no phone number disappears.

"But now I need joins!" Yes. That is what databases are built for, and with the right index a join is very fast.

## Saving something twice on purpose

Sometimes there are good reasons to store something double. This is called **denormalization**:

| Case | Is it OK? |
| --- | --- |
| The price at the time of the order | It is not double at all. It is another fact: "paid then" |
| The number of comments next to an article, because it is shown a million times | Yes, if counting is **measurably** too slow |
| The name of the customer in the order, "to save a join" | No |

The rule: **first clean, then measure, and only then double.** And decide who keeps the copy up to date.

## Common mistakes

- **Splitting too much.** A table `first_names` helps nobody. If something has only one property and is never shared, it stays a column.
- **Doubling out of fear of joins.**
- **Mistaking "looks the same" for "is the same fact".** `drinks.price` and `order_items.unit_price` are two different facts.

## Check yourself

1. What is the main idea of normalization in one sentence?
2. What is wrong with a column `phones` that contains `'555-01, 555-02'`?
3. In `books (id, title, author_name, author_birthday)`, what belongs somewhere else?
4. When may you store something twice?

## Answers

1. Store each fact in exactly one place.
2. There are two values in one cell. You can hardly search, check or change them.
3. The author's name and birthday. They are facts about the author and not about the book.
4. When you have measured that it is too slow otherwise, and when it is clear who keeps the copy up to date.
