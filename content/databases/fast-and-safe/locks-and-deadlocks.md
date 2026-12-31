---
title: Locks and deadlocks
reviewed: 2027-01-01
reviewEveryMonths: 12
---

When two people want to change the same row, one of them must wait. That is a **lock**, and it is good. But sometimes two wait for *each other*, and then nothing works any more.

## Think of a narrow bridge

Only one car fits. The other one waits. No problem. But what if two cars drive onto it from both sides? Neither can go forward, and neither wants to go back. That is a **deadlock**.

## What is locked when?

You usually do not lock anything yourself. The database does it:

| Command | Who has to wait? |
| --- | --- |
| `SELECT` | Nobody |
| `UPDATE`, `DELETE` | Only those who want to change **the same row** |
| `SELECT … FOR UPDATE` | The same |
| `ALTER TABLE` | Mostly **everybody**, even readers |

The most important sentence about PostgreSQL: **readers do not block writers, and writers do not block readers.** While someone is changing a row, everybody else simply sees the old version.

A lock stays until `COMMIT` or `ROLLBACK`. That is why transactions should be short.

## A deadlock

Two transfers at the same moment. Mina sends to Ali, and Ali sends to Mina:

```text
 Transaction 1 (Mina -> Ali)         Transaction 2 (Ali -> Mina)
 -------------------------------     -------------------------------
 locks Mina's row
                                     locks Ali's row
 wants Ali's row … waits
                                     wants Mina's row … waits
```

Both wait for ever. PostgreSQL notices this after one second and stops one of the two:

```text
ERROR:  deadlock detected
DETAIL:  Process 4711 waits for ShareLock on transaction 801; blocked by process 4712.
Process 4712 waits for ShareLock on transaction 802; blocked by process 4711.
```

One is taken back, and the other goes on. Your data are safe.

## Avoiding it: always in the same order

If everybody drives onto the bridge from the same side, nobody gets stuck. So lock rows always in the **same order**, for example by name or by id:

```sql
CREATE TABLE accounts (owner text PRIMARY KEY, balance numeric(10, 2) NOT NULL);
INSERT INTO accounts VALUES ('Ali', 100), ('Mina', 100);

BEGIN;
SELECT owner, balance FROM accounts
WHERE owner IN ('Mina', 'Ali')
ORDER BY owner
FOR UPDATE;
```

```text
CREATE TABLE
INSERT 0 2
BEGIN
 owner | balance
-------+---------
 Ali   |  100.00
 Mina  |  100.00
(2 rows)
```

Both transactions want Ali first. The second one waits right at the beginning, and there is no knot.

```sql
UPDATE accounts SET balance = balance - 20 WHERE owner = 'Mina';
UPDATE accounts SET balance = balance + 20 WHERE owner = 'Ali';
COMMIT;
```

And if it happens anyway: **just try it again.** A deadlock is not a bug in your data, only bad luck. Your app may repeat the transaction two or three times.

## Not waiting for ever

```sql
SET lock_timeout = '3s';
```

"If I do not get the lock within 3 seconds, give me an error." This is important with `ALTER TABLE` on a real website. If it waits for a long query, **all** new queries queue up behind it, and the whole page stands still.

## Taking what is free: `SKIP LOCKED`

Three baristas take orders from the same list. Nobody should wait, and nobody should make the same drink twice:

```sql
CREATE TABLE jobs (id integer PRIMARY KEY, drink text NOT NULL, done boolean NOT NULL DEFAULT false);
INSERT INTO jobs VALUES (1, 'Latte'), (2, 'Espresso'), (3, 'Tea');

BEGIN;
SELECT id, drink FROM jobs
WHERE NOT done
ORDER BY id
LIMIT 1
FOR UPDATE SKIP LOCKED;
```

```text
CREATE TABLE
INSERT 0 3
BEGIN
 id | drink
----+-------
  1 | Latte
(1 row)
```

```sql
UPDATE jobs SET done = true WHERE id = 1;
COMMIT;
```

**`SKIP LOCKED`** means: "What somebody else is holding, I simply skip." The second barista gets the espresso immediately. With this, you can build a small **queue** without any other program.

## Who is blocking whom?

If something hangs, this query shows the culprit:

```sql
SELECT pid, state, pg_blocking_pids(pid) AS blocked_by, left(query, 40) AS query
FROM pg_stat_activity
WHERE datname = current_database();
```

If you see `idle in transaction`, somebody has forgotten their `COMMIT`. With `SELECT pg_terminate_backend(pid);`, you end this connection.

## Common mistakes

- **Locking rows in a different order each time.**
- **Waiting for something slow inside a transaction**, such as a payment service.
- **Not repeating after a deadlock.** The user sees an error, although a second attempt would have worked.
- **`ALTER TABLE` at the busiest time, without `lock_timeout`.**

## Check yourself

1. Does a `SELECT` have to wait when somebody changes the row?
2. What is a deadlock?
3. How do you avoid deadlocks?
4. What does `SKIP LOCKED` do?

## Answers

1. No. It sees the old version.
2. Two transactions each hold something that the other one needs. Both would wait for ever.
3. Always lock the rows in the same order, and keep transactions short.
4. It skips rows that somebody else has locked, and does not wait.
