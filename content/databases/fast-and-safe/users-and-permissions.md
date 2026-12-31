---
title: Users and permissions
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Your app needs a password for the database. If this password is stolen, how much can a stranger do? That depends on what the user is **allowed** to do.

## Think of the keys in a hotel

The guest's card opens one room. The cleaner's card opens all the rooms, but not the safe. The manager can go everywhere. Nobody gives a guest the manager's card "because it is easier".

This is called the **principle of least privilege**: everybody gets only what they really need.

## The user `postgres` is the manager

It may do everything: read, delete, drop databases. It is good for setting things up. Your app should **never** use it.

## A user of its own for the app

In PostgreSQL, users are called **roles**:

```sql
CREATE ROLE cafe_app LOGIN PASSWORD 'choose-a-long-one';

GRANT USAGE ON SCHEMA public TO cafe_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON customers, orders, order_items TO cafe_app;
GRANT SELECT ON drinks TO cafe_app;
```

- **`GRANT … TO`** gives a right. **`REVOKE … FROM`** takes it away again.
- A **schema** is a folder for tables. The normal one is called `public`.
- The app may only *read* the drinks here.

Now slip into this role and try something:

```sql
SET ROLE cafe_app;
SELECT name FROM drinks WHERE id = 1;
```

```text
SET
   name
----------
 Espresso
(1 row)
```

```sql
UPDATE drinks SET price = 0;
```

```text
ERROR:  permission denied for table drinks
```

```sql
DROP TABLE orders;
```

```text
ERROR:  must be owner of table orders
```

Even if somebody finds a hole in your app, they cannot make everything free or delete the tables. `RESET ROLE;` takes you back.

## Three roles that make sense

| Role | May | Who uses it? |
| --- | --- | --- |
| `cafe_owner` | Create and change tables | Only the migrations |
| `cafe_app` | Read and write data | The app |
| `cafe_report` | Only read | Reports, colleagues |

For new tables, the rights are not there automatically. With `ALTER DEFAULT PRIVILEGES`, you can say what applies to all future ones.

## Rules for each row: row level security

"Mina may only see **her own** orders." Usually your backend takes care of this with `WHERE customer_id = …`. But if you forget it only once, she sees everything.

PostgreSQL can check it itself. This is called **row level security**, short RLS:

```sql
RESET ROLE;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY own_orders ON orders
FOR ALL TO cafe_app
USING (customer_id = current_setting('app.customer_id')::integer);
```

In words: "For `cafe_app`, a row exists only if it belongs to the customer who is logged in." At the beginning of each request, your app says who that is:

```sql
SET ROLE cafe_app;
BEGIN;
SELECT set_config('app.customer_id', '2', true);
SELECT id, customer_id, status FROM orders ORDER BY id;
COMMIT;
```

```text
SET
BEGIN
 set_config
------------
 2
(1 row)

 id | customer_id | status
----+-------------+--------
  2 |           2 | paid
  8 |           2 | open
(2 rows)

COMMIT
```

There is no `WHERE` in the query, and yet only Ali's orders come. The `true` in `set_config` means: "only for this transaction". This is important, because the next guest gets the same connection.

**Supabase** works like this. There, the browser is allowed to ask the database directly, and *only* these rules protect the data. If you use it, RLS must be switched on for **every** table.

Two traps:

- The **owner** of the table and superusers are *not* restricted. So never test it as `postgres`.
- If RLS is on and there is no policy, nobody sees anything. That is safe, but surprising.

## Personal data

- **Passwords:** never store them as they are, only as a hash (see *Login* in the Next.js group).
- **Collect only what you need.** Data that you do not have cannot be stolen.
- **Card numbers:** never save them yourself. Leave that to a payment service.
- **Connection:** always encrypted (`sslmode=verify-full`) as soon as the database is on another computer.

## Common mistakes

- **The app runs as `postgres`.**
- **The same password for tests and for the real database.**
- **The database can be reached from the whole internet.** Allow only your server.
- **Testing RLS as the owner** and believing that it works, or that it does not.

## Check yourself

1. What does "least privilege" mean?
2. How do you allow a role only to read?
3. What does row level security do?
4. For whom does RLS *not* apply?

## Answers

1. Everybody gets only the rights that they really need.
2. `GRANT SELECT ON … TO role`.
3. The database itself decides for each row who may see or change it.
4. For the owner of the table and for superusers.
