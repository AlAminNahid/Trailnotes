---
title: 'Project: ticket shop'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

A famous band is coming. Tickets go on sale at 10:00, and a thousand people click in the same second. You build a database that never sells a seat twice.

## What you practise

Constraints, transactions, locks, indexes and permissions.

## The rules

1. A concert has numbered seats.
2. Whoever chooses a seat **holds** it for 10 minutes, in order to pay.
3. If they do not pay, the seat becomes free again by itself.
4. A sold seat stays sold.
5. Everybody may have at most **4** seats per concert.

## Plan first

**Which column shows that a seat is free?** Think about it before you read on.

A column `status = 'held'` has a problem: who sets it back after 10 minutes? You would need a program that cleans up all the time. It is more elegant to store **until when** it is held. If this time is over, the seat is free, with nobody doing anything.

## Hints

- A seat is free if it is not sold **and** its hold is over.
- Look and reserve in **one** command: `UPDATE … WHERE free … RETURNING`.
- Rule 5 needs a lock, because you have to count. Lock something that exists only once per person.

## One solution

```sql
CREATE TABLE concerts (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  band text NOT NULL
);

CREATE TABLE users (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE seats (
  concert_id integer NOT NULL REFERENCES concerts (id),
  number     integer NOT NULL,
  user_id    integer REFERENCES users (id),
  held_until timestamptz,
  sold_at    timestamptz,
  PRIMARY KEY (concert_id, number),
  CHECK (sold_at IS NULL OR user_id IS NOT NULL)
);
CREATE INDEX seats_user ON seats (user_id);

INSERT INTO concerts (band) VALUES ('The Milk Foams');
INSERT INTO users (name) SELECT 'User ' || n FROM generate_series(1, 200) AS n;
INSERT INTO seats (concert_id, number) SELECT 1, n FROM generate_series(1, 50) AS n;
```

The `CHECK` says: what is sold must belong to somebody.

### Holding a seat

```sql
CREATE FUNCTION hold_seat(p_user integer, p_concert integer, p_number integer)
RETURNS text
LANGUAGE plpgsql AS $$
DECLARE
  seats_so_far integer;
BEGIN
  PERFORM 1 FROM users WHERE id = p_user FOR UPDATE;

  SELECT count(*) INTO seats_so_far FROM seats
  WHERE concert_id = p_concert AND user_id = p_user
    AND (sold_at IS NOT NULL OR held_until > now());
  IF seats_so_far >= 4 THEN
    RETURN 'too many';
  END IF;

  UPDATE seats SET user_id = p_user, held_until = now() + interval '10 minutes'
  WHERE concert_id = p_concert AND number = p_number
    AND sold_at IS NULL
    AND (held_until IS NULL OR held_until <= now());

  IF FOUND THEN
    RETURN 'ok';
  END IF;
  RETURN 'taken';
END;
$$;
```

Step by step:

1. **`FOR UPDATE` on the user.** If the same person clicks twice at once, the second click waits. So nobody can cheat with the counting. Different people do not disturb each other.
2. **Count.** Only sold seats and valid holds count.
3. **The decisive `UPDATE`.** Looking and reserving are one step. If two people want the same seat, the second one waits, then sees that it is held, and changes 0 rows.
4. **`FOUND`** is true if the last command found something.

### Paying

```sql
CREATE FUNCTION buy_seat(p_user integer, p_concert integer, p_number integer)
RETURNS boolean
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE seats SET sold_at = now(), held_until = NULL
  WHERE concert_id = p_concert AND number = p_number
    AND user_id = p_user AND sold_at IS NULL AND held_until > now();
  RETURN FOUND;
END;
$$;
```

You can buy only what you are holding, and only as long as the time is not over.

## Try it out

```sql
SELECT hold_seat(1, 1, 10) AS user_1, hold_seat(2, 1, 10) AS user_2;
```

```text
 user_1 | user_2
--------+--------
 ok     | taken
(1 row)
```

User 2 is too late. Now user 1 pays, and user 2 tries it too:

```sql
SELECT buy_seat(1, 1, 10) AS user_1, buy_seat(2, 1, 10) AS user_2;
```

```text
 user_1 | user_2
--------+--------
 t      | f
(1 row)
```

**Let the time run out.** We do not want to wait for 10 minutes, so we turn back the clock:

```sql
SELECT hold_seat(3, 1, 11) AS user_3;
UPDATE seats SET held_until = now() - interval '1 second' WHERE number = 11;
SELECT hold_seat(4, 1, 11) AS user_4, buy_seat(3, 1, 11) AS user_3_pays_too_late;
```

```text
 user_3
--------
 ok
(1 row)

UPDATE 1
 user_4 | user_3_pays_too_late
--------+----------------------
 ok     | f
(1 row)
```

**At most four:**

```sql
SELECT n AS seat, hold_seat(5, 1, n) AS answer FROM generate_series(20, 25) AS n;
```

```text
 seat |  answer
------+----------
   20 | ok
   21 | ok
   22 | ok
   23 | ok
   24 | too many
   25 | too many
(6 rows)
```

## The real test: everybody at once

With one window, you cannot prove that it works. This little program lets 200 users fight for 50 seats, all at the same time:

```ts
// rush.ts
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 20 });

async function tryToBuy(user: number): Promise<number> {
  let bought = 0;
  for (let i = 0; i < 10; i++) {
    const seat = Math.floor(Math.random() * 50) + 1;
    const held = await pool.query("SELECT hold_seat($1, 1, $2) AS answer", [user, seat]);
    if (held.rows[0].answer !== "ok") continue;
    const paid = await pool.query("SELECT buy_seat($1, 1, $2) AS ok", [user, seat]);
    if (paid.rows[0].ok) bought++;
  }
  return bought;
}

await pool.query("UPDATE seats SET user_id = NULL, held_until = NULL, sold_at = NULL");
const results = await Promise.all(Array.from({ length: 200 }, (_, i) => tryToBuy(i + 1)));
const sold = await pool.query("SELECT count(*)::int AS n FROM seats WHERE sold_at IS NOT NULL");

console.log("People think they bought:", results.reduce((sum, n) => sum + n, 0));
console.log("Seats sold:", sold.rows[0].n);
console.log("Most seats for one person:", Math.max(...results));
await pool.end();
```

Start it with `node rush.ts`. (How to connect from TypeScript is shown in the next group.) The first two numbers must be **exactly the same**. If they are not, a seat was sold twice.

## Look at it again

**Try the wrong way too.** Many apps first look, and then write, in two steps. Add this function to `rush.ts`, and call it in place of `tryToBuy`:

```ts
async function wrongWay(user: number): Promise<number> {
  let bought = 0;
  for (let i = 0; i < 10; i++) {
    const seat = Math.floor(Math.random() * 50) + 1;
    const found = await pool.query("SELECT sold_at FROM seats WHERE number = $1", [seat]);
    if (found.rows[0].sold_at !== null) continue;
    await pool.query("UPDATE seats SET user_id = $1, sold_at = now() WHERE number = $2", [user, seat]);
    bought++;
  }
  return bought;
}
```

In my test, about 200 people thought that they had bought one of the 50 seats. Between `SELECT` and `UPDATE`, others were faster. That is exactly how double bookings happen in real life.

## Checklist

- [ ] The two numbers of the test are the same, even after ten runs.
- [ ] Nobody has more than 4 seats.
- [ ] After 10 minutes, a seat is free again without any cleaning.
- [ ] Nobody can pay for a seat that they are not holding.

## Make it better

- Show all the free seats of a concert. Which index helps?
- "Give me **any** free seat": use `FOR UPDATE SKIP LOCKED`.
- Give the app a role of its own that may only call the two functions and may not change the table directly. (Look up `SECURITY DEFINER`.)
