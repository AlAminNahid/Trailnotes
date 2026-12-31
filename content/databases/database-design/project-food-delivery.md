---
title: 'Project: food delivery database'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Until now, the tables were given. This time you get only a description and design everything yourself, as in a real job.

## What you practise

From an idea to tables, relationships, constraints, ids and history.

## The order

> "Customers order from restaurants. Every restaurant has its own menu. A customer can have several addresses. An order goes to exactly one address and contains dishes from **one** restaurant. A rider brings it. We want to see at any time where an order is: placed, cooking, on the way, delivered or cancelled, and **since when**. Afterwards, the customer can rate the order with 1 to 5 stars."

## Plan first

Take a sheet of paper and 20 minutes:

1. Mark the nouns. Which ones become tables?
2. Ask "one or many?" in both directions for each pair.
3. Draw it.
4. Write down the rules: what may **never** happen?

Only then read on.

## Four questions that are easy to miss

- The customer moves house and changes the address. What do old orders show?
- The restaurant raises the price of the pizza. What does the old invoice say?
- "Since when is it on the way?" Is one column `status` enough?
- Can an order contain a dish from a different restaurant?

## Hints

- **The address:** copy the text into the order. It is a fact about *this* delivery.
- **The status:** a table of its own, `order_events`. Each change is a new row.
- **The foreign restaurant** is the hardest one. A foreign key can have **two** columns.

## One solution

```sql
CREATE TABLE customers (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL
);
CREATE UNIQUE INDEX customers_email_once ON customers (lower(email));

CREATE TABLE addresses (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_id bigint NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  label       text NOT NULL,
  street      text NOT NULL,
  city        text NOT NULL
);

CREATE TABLE restaurants (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE dishes (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  restaurant_id bigint NOT NULL REFERENCES restaurants (id),
  name          text NOT NULL,
  price         numeric(8, 2) NOT NULL CHECK (price >= 0),
  is_available  boolean NOT NULL DEFAULT true,
  UNIQUE (restaurant_id, name),
  UNIQUE (id, restaurant_id)
);

CREATE TABLE riders (
  id   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE orders (
  id            uuid PRIMARY KEY DEFAULT uuidv7(),
  customer_id   bigint NOT NULL REFERENCES customers (id),
  restaurant_id bigint NOT NULL REFERENCES restaurants (id),
  rider_id      bigint REFERENCES riders (id),
  deliver_to    text NOT NULL,
  stars         integer CHECK (stars BETWEEN 1 AND 5),
  UNIQUE (id, restaurant_id)
);

CREATE TABLE order_items (
  order_id      uuid NOT NULL,
  restaurant_id bigint NOT NULL,
  dish_id       bigint NOT NULL,
  quantity      integer NOT NULL CHECK (quantity > 0),
  unit_price    numeric(8, 2) NOT NULL,
  PRIMARY KEY (order_id, dish_id),
  FOREIGN KEY (order_id, restaurant_id) REFERENCES orders (id, restaurant_id) ON DELETE CASCADE,
  FOREIGN KEY (dish_id, restaurant_id)  REFERENCES dishes (id, restaurant_id)
);

CREATE TABLE order_events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id    uuid NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  status      text NOT NULL
              CHECK (status IN ('placed', 'cooking', 'on the way', 'delivered', 'cancelled')),
  happened_at timestamptz NOT NULL DEFAULT now()
);
```

### Why is `restaurant_id` in `order_items`?

It looks double. But this column is the trick: it is in **both** foreign keys. So the restaurant of the order and the restaurant of the dish must be the same. For this, `UNIQUE (id, restaurant_id)` is needed in both tables.

## Try it out

```sql
INSERT INTO customers (name, email) VALUES ('Mina', 'mina@mail.com');
INSERT INTO restaurants (name) VALUES ('Pizza Roma'), ('Sushi Go');
INSERT INTO dishes (restaurant_id, name, price) VALUES
  (1, 'Margherita', 8.50), (1, 'Tiramisu', 4.50), (2, 'Salmon roll', 6.00);

INSERT INTO orders (id, customer_id, restaurant_id, deliver_to)
VALUES ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 1, 1, 'Main Street 5, Berlin');

INSERT INTO order_items VALUES
  ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 1, 1, 2, 8.50),
  ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 1, 2, 1, 4.50);

INSERT INTO order_events (order_id, status, happened_at) VALUES
  ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 'placed',     '2027-01-05 18:00+00'),
  ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 'cooking',    '2027-01-05 18:04+00'),
  ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 'on the way', '2027-01-05 18:25+00');
```

**Can sushi get into the pizza order?**

```sql
INSERT INTO order_items
VALUES ('0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04', 1, 3, 1, 6.00);
```

```text
ERROR:  insert or update on table "order_items" violates foreign key constraint "order_items_dish_id_restaurant_id_fkey"
DETAIL:  Key (dish_id, restaurant_id)=(3, 1) is not present in table "dishes".
```

No. There is no dish 3 in restaurant 1.

**Where is each order now, and since when?**

```sql
SELECT DISTINCT ON (o.id) c.name, r.name AS restaurant, e.status, e.happened_at
FROM orders o
JOIN customers c    ON c.id = o.customer_id
JOIN restaurants r  ON r.id = o.restaurant_id
JOIN order_events e ON e.order_id = o.id
ORDER BY o.id, e.happened_at DESC;
```

```text
 name | restaurant |   status   |      happened_at
------+------------+------------+------------------------
 Mina | Pizza Roma | on the way | 2027-01-05 18:25:00+00
(1 row)
```

**How long did each step take?**

```sql
SELECT status, happened_at,
       lead(happened_at) OVER (PARTITION BY order_id ORDER BY happened_at) - happened_at AS took
FROM order_events
ORDER BY happened_at;
```

```text
   status   |      happened_at       |   took
------------+------------------------+----------
 placed     | 2027-01-05 18:00:00+00 | 00:04:00
 cooking    | 2027-01-05 18:04:00+00 | 00:21:00
 on the way | 2027-01-05 18:25:00+00 |
(3 rows)
```

With one column `status`, you could never answer this question. That is the advantage of a table with events.

## Look at it again

**Is this too much?** For a first version, perhaps. A column `status` in `orders` *in addition* makes the most frequent question easier: "Which orders are open?" Then you have the fact twice, and both must be changed in one step (in a transaction). Decide consciously, and write down why.

**There is no single right solution.** If yours looks different, ask only: can something happen that must not happen? And can all the questions be answered?

## Checklist

- [ ] A dish from a foreign restaurant is refused.
- [ ] Old orders keep their price and their address.
- [ ] You can see how long the cooking took.
- [ ] 6 stars are refused.
- [ ] The same email cannot be used twice, not even with capital letters.

## Make it better

- Opening hours for each restaurant and weekday.
- Vouchers: each customer may use each one only once.
- A rider may have at most one order "on the way". Which rule from *Constraints* fits?
