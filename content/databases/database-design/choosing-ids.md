---
title: Choosing ids
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Every row needs an id. You can let the database count (1, 2, 3 …), or take a long random number. Both are good, but for different cases.

## Think of number plates

In a small village, cars could simply have the numbers 1, 2, 3. Everybody would then see how many cars there are, and when yours was registered. A random plate tells nobody anything.

## Way 1: counting

```sql
id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY
```

- Small, fast, and easy to read: "Look at order 4711."
- The order shows what is newer.
- **But:** everybody can guess. If my invoice is at `/invoices/1041`, I will try `/invoices/1040`.

**`integer` or `bigint`?** `integer` ends at about 2.1 billion. For a coffee shop, this is enough for ever. For events and messages in a big app, take `bigint`. Changing it later is a lot of work, so when in doubt, take `bigint`.

## Way 2: UUID

A **UUID** is a number with 128 bits. It is so big that two computers never create the same one, even without asking each other:

```text
0198c6a2-7d3f-7c41-9b8e-2f6d1a5c9e04
```

There are two common versions:

| Version | What is it like? |
| --- | --- |
| **v4** | Completely random |
| **v7** | The time at the front, chance behind it |

For a database, **v7 is better**. New rows land next to each other in the index, because the time comes first. With v4, they land everywhere, and with very big tables this makes writing slower.

Since version 18, PostgreSQL can do v7 itself:

```sql
CREATE TABLE invoices (
  id    uuid PRIMARY KEY DEFAULT uuidv7(),
  total numeric(8, 2) NOT NULL
);
INSERT INTO invoices (total) VALUES (12.50), (8.00);
SELECT total FROM invoices ORDER BY id;
```

```text
CREATE TABLE
INSERT 0 2
 total
-------
 12.50
  8.00
(2 rows)
```

The ids are sorted by time, although nobody counted. In older versions, there is `gen_random_uuid()`, which gives you v4.

- Nobody can guess the next one.
- Your app can create the id itself, even without internet.
- **But:** it is longer (16 bytes and not 4 or 8), and nobody can read it out on the phone.
- A v7 shows the **time of creation**. If that is secret, take v4.

## Which one do I take?

| Situation | Take |
| --- | --- |
| Learning, internal tools, small apps | Counting |
| The id is in an address that strangers see | UUID |
| Several devices or servers create rows | UUID v7 |
| Tables in between | No own id. Take both foreign keys together |

## You can also have both

Inside, a small number is used for joins. Outside, you show something else:

```sql
id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
public_id uuid NOT NULL UNIQUE DEFAULT uuidv7()
```

This is a bit more work. Do it only if you really need it.

## An id that cannot be guessed is no protection

This is important: a UUID in the address is **not a lock**. People forward links, and addresses are in the browser history. Your backend must always check: "Does this invoice belong to this person?"

## Why not the email as id?

A key that has a meaning is called a **natural key**. It sounds practical:

- Emails change, and then you would have to change every pointer to them.
- "This will never change" is nearly always wrong.

There are good exceptions: country codes (`DE`, `FR`) or currencies (`EUR`). They are short, fixed and known everywhere.

## Holes in the numbers

Ids go 1, 2, 4, 5. Where is 3? Someone began to order, and it failed. The number was already given out and does not come back. This is **normal**.

Do you need invoice numbers without holes, because the tax office wants it? Then this is a *different* number, with its own logic, and not the `id`.

## Common mistakes

- **Counting ids in public addresses and no check in the backend.**
- **UUIDs as `text`.** Take the type `uuid`. It needs less than half the space and checks the format.
- **Expecting ids without holes.**
- **Giving the id a meaning**, such as "from 1000 on, they are regular customers".

## Check yourself

1. Name one advantage and one disadvantage of counting ids.
2. Why is UUID v7 better for a database than v4?
3. Does a UUID protect an invoice from strangers?
4. Why is the email a bad primary key?

## Answers

1. They are small and easy to read. But everybody can guess the next one.
2. It begins with the time. So new rows lie next to each other in the index.
3. No. The backend must check who is allowed to see it.
4. It can change, and then all the pointers to it must be changed too.
