---
title: Relationships and foreign keys
reviewed: 2027-01-01
reviewEveryMonths: 12
---

You split your data into several tables. **Foreign keys** hold them together, and they make sure that no pointer leads into nothing.

## Think of a cloakroom

You hand in your coat and get number 27. The number is not the coat, but it leads to it. A good cloakroom never gives out a number without a coat, and never throws a coat away while somebody still has its number.

## The three kinds of relationships

| Kind | Example | Where is the pointer? |
| --- | --- | --- |
| **One to many** | One customer has many orders | In the "many" table: `orders.customer_id` |
| **Many to many** | An order has many drinks, and a drink is in many orders | In a table of its own in between: `order_items` |
| **One to one** | A customer has one profile | In one of the two, with `UNIQUE` |

One to many is by far the most common one.

## Creating a foreign key

This is how it is written in `cafe.sql`:

```sql
CREATE TABLE orders (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id integer REFERENCES customers (id),
  ...
);
```

`REFERENCES customers (id)` means: "What is here must be an `id` in the table `customers`." Try it with customer 99:

```sql
INSERT INTO orders (customer_id) VALUES (99);
```

```text
ERROR:  insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"
DETAIL:  Key (customer_id)=(99) is not present in table "customers".
```

The database refuses an order for somebody who does not exist.

## What happens when you delete?

Mina has orders. May you delete her?

```sql
DELETE FROM customers WHERE name = 'Mina';
```

```text
ERROR:  update or delete on table "customers" violates foreign key constraint "orders_customer_id_fkey" on table "orders"
DETAIL:  Key (id)=(1) is still referenced from table "orders".
```

No, because then her orders would point into nothing. You decide what should happen when you create the table:

| Rule | If the customer is deleted … |
| --- | --- |
| (nothing) | … it is forbidden, as long as there are orders |
| `ON DELETE CASCADE` | … their orders are deleted too |
| `ON DELETE SET NULL` | … the orders stay, but without a customer |

How do you choose? Ask: "Does it make sense **without** the other one?"

- An order item without its order makes no sense. `CASCADE`.
- An invoice without a customer is still important. Forbid it, or `SET NULL`.

**Be careful with `CASCADE`.** One `DELETE` can remove thousands of rows in other tables.

## Many to many: the table in between

A drink cannot have a column `order_id`, because it is in many orders. An order cannot have a column `drink_id`, because it has many drinks. So there is a table in between, and each row is **one connection**:

```sql
SELECT * FROM order_items WHERE order_id IN (1, 2);
```

```text
 order_id | drink_id | quantity | unit_price
----------+----------+----------+------------
        1 |        2 |        1 |       3.50
        1 |        1 |        1 |       2.00
        2 |        3 |        2 |       3.20
(3 rows)
```

"In order 1, there is drink 2 once and drink 1 once."

Two things are remarkable:

**The primary key has two columns:** `PRIMARY KEY (order_id, drink_id)`. Each drink appears only once per order. If you want two, you raise the `quantity`.

**The price is saved here again.** Isn't that double? No! `drinks.price` is the price *today*. `unit_price` is what the guest *paid then*. If the latte becomes more expensive tomorrow, the old invoice must not change.

## One to one

```sql
CREATE TABLE loyalty_cards (
  customer_id integer PRIMARY KEY REFERENCES customers (id) ON DELETE CASCADE,
  points      integer NOT NULL DEFAULT 0
);
```

The foreign key is the primary key at the same time. So each customer can have at most one card.

## A pointer to the same table

An employee has a boss, and the boss is an employee too:

```sql
CREATE TABLE employees (
  id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name    text NOT NULL,
  boss_id integer REFERENCES employees (id)
);
```

The big boss has `NULL` there. You can store comments with answers in the same way.

## Good to know: an index is missing

PostgreSQL creates an index for the *primary* key by itself, but **not** for the foreign key. For `orders.customer_id`, you usually create one yourself. You will see why in *How an index works*.

## Common mistakes

- **No foreign key, only a column with a number.** At some point, there are orders for customers who do not exist.
- **The pointer on the wrong side.** `customers.order_id` would allow only one order per customer.
- **`CASCADE` everywhere.**
- **Deleting tables in the wrong order.** First those that point, then those that are pointed at.

## Check yourself

1. In which table is the foreign key with "one customer has many orders"?
2. What do you need for "many to many"?
3. What does `ON DELETE CASCADE` do?
4. Why does `order_items` have its own price?

## Answers

1. In `orders`, so on the "many" side.
2. A table in between with two foreign keys.
3. If the main row is deleted, the rows that point to it are deleted too.
4. It is the price at the moment of the order. Later changes must not alter old invoices.
