---
title: 'Transactions: all or nothing'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Mina sends Ali 20 euros. That is **two** changes: minus 20 for her, plus 20 for him. What if the power fails exactly in between? A **transaction** makes sure that both happen, or neither of them.

## Think of a swap

You swap a book for a game with a friend. Nobody lets go before both are holding both things. There is no moment in which one has everything and the other has nothing.

## The three commands

| Command | Meaning |
| --- | --- |
| `BEGIN` | From here on, everything belongs together |
| `COMMIT` | Finished, save everything |
| `ROLLBACK` | Forget everything since `BEGIN` |

## The transfer

```sql
CREATE TABLE accounts (
  owner   text PRIMARY KEY,
  balance numeric(10, 2) NOT NULL CHECK (balance >= 0)
);
INSERT INTO accounts VALUES ('Mina', 50), ('Ali', 10);

BEGIN;
UPDATE accounts SET balance = balance - 20 WHERE owner = 'Mina';
UPDATE accounts SET balance = balance + 20 WHERE owner = 'Ali';
COMMIT;

SELECT * FROM accounts ORDER BY owner;
```

```text
CREATE TABLE
INSERT 0 2
BEGIN
UPDATE 1
UPDATE 1
COMMIT
 owner | balance
-------+---------
 Ali   |   30.00
 Mina  |   30.00
(2 rows)
```

If the computer crashes before the `COMMIT`, then after the restart it is as if nothing had happened.

## When something goes wrong

Now Mina wants to send 100 euros, but she has only 30:

```sql
BEGIN;
UPDATE accounts SET balance = balance + 100 WHERE owner = 'Ali';
UPDATE accounts SET balance = balance - 100 WHERE owner = 'Mina';
```

```text
BEGIN
UPDATE 1
ERROR:  new row for relation "accounts" violates check constraint "accounts_balance_check"
DETAIL:  Failing row contains (Mina, -70.00).
```

Ali already got his 100 euros! But the transaction is **broken** now. Everything after an error is refused:

```sql
SELECT * FROM accounts;
```

```text
ERROR:  current transaction is aborted, commands ignored until end of transaction block
```

The only way out is `ROLLBACK`:

```sql
ROLLBACK;
SELECT * FROM accounts ORDER BY owner;
```

```text
ROLLBACK
 owner | balance
-------+---------
 Ali   |   30.00
 Mina  |   30.00
(2 rows)
```

Ali's 100 euros are gone again. The money was never lost and never doubled.

## Nobody sees half of it

Until you say `COMMIT`, **only you** see your changes. Everybody else sees the old state. So a colleague who makes a report right now never sees the moment in which 20 euros are missing.

## ACID: the four promises

You will hear this word in every job interview:

| Letter | Promise | In our example |
| --- | --- | --- |
| **A**tomicity | All or nothing | Never only half a transfer |
| **C**onsistency | The rules are always true | No balance under 0 |
| **I**solation | People do not disturb each other | Nobody sees intermediate states |
| **D**urability | What is saved stays saved | Even after a power failure |

## Every command is already a transaction

If you do not write `BEGIN`, each single command is its own little transaction. `UPDATE drinks SET price = price + 1` changes all the rows or none, never only half.

So you need `BEGIN` only if **several** commands belong together. Typical cases:

- An order **and** its items
- Reduce the stock **and** save the sale
- Create a user **and** their settings

## In your app

```ts
await client.query("BEGIN");
try {
  await client.query("UPDATE …");
  await client.query("UPDATE …");
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
}
```

You will see the complete version in the group *Databases in Your App*.

## What does *not* belong into a transaction?

- **Waiting for other services.** If a payment service takes 10 seconds, others wait for your locked rows during this time.
- **Sending emails.** You cannot take back an email with `ROLLBACK`. First `COMMIT`, then send.

Keep transactions **short**: begin, change, finish.

## Also for tables

In PostgreSQL, you can even take back `CREATE TABLE` and `DROP TABLE`. This is very useful for migrations, and in MySQL it does not work.

## Common mistakes

- **Forgetting `COMMIT`.** You see your changes, but nobody else does. When you close the window, they are gone.
- **Leaving a transaction open.** Others wait.
- **Going on after an error without `ROLLBACK`.**

## Check yourself

1. What does `ROLLBACK` do?
2. What does the A in ACID mean?
3. Can others see your changes before `COMMIT`?
4. Why should you not send an email inside a transaction?

## Answers

1. It takes back everything since `BEGIN`.
2. Atomicity: all or nothing.
3. No.
4. It cannot be taken back. If the transaction fails afterwards, the email is already out.
