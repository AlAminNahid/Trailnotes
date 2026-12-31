---
title: Testing code with a database
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Your function sends SQL. How do you test it? Not with an imitation, because it would never notice that your SQL is wrong. You need a **real** database, but one that is empty and fast.

## Think of a flight simulator

A pilot practises the emergency not with passengers on board, and not with a paper aeroplane either. They sit in a simulator that behaves exactly like the real thing. Afterwards, somebody presses "Reset".

## Three ways

| Way | Advantage | Disadvantage |
| --- | --- | --- |
| **PGlite**: PostgreSQL inside your program | Nothing to install, starts at once | Only one connection |
| A test database of your own | Exactly like the real one | It must be running |
| **Testcontainers**: starts Docker by itself | Exactly like the real one, always fresh | Needs Docker, slower |

We take **PGlite**. You know it from the browser. It also runs in Node.js:

```bash
npm install -D @electric-sql/pglite
```

## Code that can be tested

The trick: your function gets the database **as a parameter**, and does not fetch it itself. So you can give it a different one in the test:

```ts
// stock.ts
export type Database = {
  query<T>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>;
};

export async function buy(db: Database, productId: number, quantity: number): Promise<number | null> {
  const { rows } = await db.query<{ stock: number }>(
    `UPDATE products SET stock = stock - $2
     WHERE id = $1 AND stock >= $2
     RETURNING stock`,
    [productId, quantity],
  );
  return rows[0]?.stock ?? null;
}

export async function popular(db: Database): Promise<string[]> {
  const { rows } = await db.query<{ name: string }>(
    "SELECT name FROM products WHERE stock < 5 ORDER BY stock, name",
  );
  return rows.map((row) => row.name);
}
```

The type `Database` says only: "I need something with a `query`." PGlite has that.

## The tests

```ts
// stock.test.ts
import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { buy, popular } from "./stock.ts";

const db = new PGlite();

await db.exec(`
  CREATE TABLE products (
    id    integer PRIMARY KEY,
    name  text NOT NULL,
    stock integer NOT NULL CHECK (stock >= 0)
  )
`);

beforeEach(async () => {
  await db.exec(`
    TRUNCATE products;
    INSERT INTO products VALUES (1, 'Mug', 3), (2, 'Teapot', 10);
  `);
});

after(() => db.close());

test("buying reduces the stock", async () => {
  assert.equal(await buy(db, 1, 2), 1);
});

test("you cannot buy more than there is", async () => {
  assert.equal(await buy(db, 1, 4), null);
  const { rows } = await db.query<{ stock: number }>("SELECT stock FROM products WHERE id = 1");
  assert.equal(rows[0].stock, 3);
});

test("an unknown product gives null", async () => {
  assert.equal(await buy(db, 99, 1), null);
});

test("only products with little stock are shown", async () => {
  assert.deepEqual(await popular(db), ["Mug"]);
});
```

```text
✔ buying reduces the stock
✔ you cannot buy more than there is
✔ an unknown product gives null
✔ only products with little stock are shown
ℹ pass 4
ℹ fail 0
```

- **`beforeEach`** makes everything clean before **each** test. So no test depends on another one.
- In your real project, you do not copy `CREATE TABLE` into the test. You run your **migrations**. So you test them at the same time.

## What do you test?

- **Your own rules:** "Not more than there is." "Only my own orders."
- **The edge cases:** empty lists, `NULL`, unknown ids.
- **Not** whether PostgreSQL can sort. Others have already tested that.

## What this test cannot show

PGlite has only one connection. "Two people at the same time" cannot be tested with it. For that, you need a real server, as in the project *Ticket shop*.

## Never the real database!

A test deletes everything before each run. Imagine that `DATABASE_URL` points to the real database. Put a safety catch into tests with a real server:

```ts
if (!process.env.DATABASE_URL?.endsWith("_test")) {
  throw new Error("Tests run only on a database whose name ends in _test");
}
```

These three lines have saved many jobs.

## Common mistakes

- **Imitating the database (mocking).** Then you test only your imitation.
- **SQLite in the test and PostgreSQL in real life.** They differ in too many details.
- **Tests that build on each other.** If the first one fails, all fail.
- **Tests against the real database.**

## Check yourself

1. Why should you not imitate the database?
2. What does `beforeEach` do here?
3. Why does the function get `db` as a parameter?
4. What can you *not* test with PGlite?

## Answers

1. An imitation does not notice wrong SQL.
2. It brings the table back to the same state before each test.
3. So that you can give it a test database.
4. Several connections at the same time.
