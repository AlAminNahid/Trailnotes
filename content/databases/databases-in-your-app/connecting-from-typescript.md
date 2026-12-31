---
title: Connecting from TypeScript
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You can talk to the database by hand. Now your program should do it. For this it needs a **driver**: a small library that knows the language of the database.

## Think of an interpreter

You speak TypeScript, and the database speaks its own language over the network. The driver sits in between and translates in both directions.

## Set it up

You need Node.js 24 or newer, because it can run `.ts` files directly.

```bash
mkdir cafe-app && cd cafe-app
npm init -y
npm pkg set type=module
npm install pg
npm install -D typescript @types/pg @types/node@24
```

`pg` is the most widely used driver for PostgreSQL. So that your editor understands the code, create this file:

```json
{
  "compilerOptions": {
    "module": "nodenext",
    "target": "esnext",
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true
  }
}
```

Its name is `tsconfig.json`. (`skipLibCheck` means: check only my own code, and not the code of the packages.) And this is `.env`, with your own password:

```text
DATABASE_URL=postgresql://postgres:secret@localhost:5432/cafe
```

**Write `.env` into your `.gitignore` immediately.** The password must not get into Git.

## The connection in one file

```ts
// db.ts
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing");

export const pool = new Pool({ connectionString });
```

A **pool** looks after several connections for you. Why it is needed is in the note after next. For now: create it **once**, and use it everywhere.

The check in the middle helps you. Without it, you would get a strange message much later if `.env` is missing.

## The first query

Load `cafe.sql` into your database first. Then:

```ts
// menu.ts
import { pool } from "./db.ts";

type Drink = { id: number; name: string; price: string };

const result = await pool.query<Drink>("SELECT id, name, price FROM drinks ORDER BY id LIMIT 3");

for (const drink of result.rows) {
  console.log(drink.id, drink.name, drink.price);
}
console.log(result.rows[0]);

await pool.end();
```

```bash
node --env-file=.env menu.ts
```

```text
1 Espresso 2.00
2 Latte 3.50
3 Cappuccino 3.20
{ id: 1, name: 'Espresso', price: '2.00' }
```

- **`pool.query(…)`** sends the SQL and waits. So you need `await`.
- **`result.rows`** is a normal array of objects.
- **`result.rowCount`** says how many rows were found or changed.
- **`pool.end()`** closes everything. A script needs it to finish. A server runs on and does **not** call it.

## Why is the price a text?

Look at the last line closely: `price: '2.00'`, in quotation marks! This is not a mistake. `numeric` in PostgreSQL is **exact**, and a `number` in JavaScript is not. The driver does not want to lose any cents and gives you a text.

What do you do?

- **Showing:** `Number(drink.price).toFixed(2)`.
- **Calculating:** let the database do it (`sum(quantity * unit_price)`), or store whole cents as `integer`.

This table shows you what arrives:

| In PostgreSQL | In JavaScript |
| --- | --- |
| `integer` | `number` |
| `text`, `uuid` | `string` |
| `boolean` | `boolean` |
| `numeric` | `string`, to be exact |
| `bigint`, and so also `count(*)` | `string`, because it can be too big |
| `timestamptz` | `Date` |
| `jsonb` | Object, already unpacked |
| `NULL` | `null` |

For `count`, write `count(*)::int`, and you get a number.

## The type is only a promise

`pool.query<Drink>` does **not check** anything. You tell TypeScript: "Believe me, it looks like this." If you misspell a column in SQL, TypeScript does not notice. In *Drizzle and Prisma*, you will see tools that can do that.

## Values from outside

```ts
// find.ts
import { pool } from "./db.ts";

const maximum = Number(process.argv[2] ?? 3);

const { rows } = await pool.query<{ name: string }>(
  "SELECT name FROM drinks WHERE price <= $1 ORDER BY price",
  [maximum],
);
console.log(rows.map((row) => row.name));

await pool.end();
```

```text
[ 'Espresso', 'Green tea' ]
```

`$1` is a placeholder. The value comes separately in the list behind it. Why this is so important is explained in the next note.

## When something goes wrong

Each error from the database has a **code** with five characters:

```ts
// register.ts
import { DatabaseError } from "pg";
import { pool } from "./db.ts";

async function register(name: string, email: string): Promise<string> {
  try {
    await pool.query("INSERT INTO customers (name, email) VALUES ($1, $2)", [name, email]);
    return "Welcome!";
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") {
      return "This email is already registered.";
    }
    throw error;
  }
}

console.log(await register("Nora", "nora@mail.com"));
console.log(await register("Mina", "mina@mail.com"));
await pool.end();
```

```text
Welcome!
This email is already registered.
```

| Code | Meaning |
| --- | --- |
| `23505` | `UNIQUE` was broken: it already exists |
| `23503` | Foreign key: the other row does not exist |
| `23514` | `CHECK` was broken |
| `23502` | `NOT NULL` was broken |

You do not ask first whether the email exists. You try, and react to the error. So nobody can come in between.

All other errors are **thrown on**. Never swallow an error that you do not know.

## Common mistakes

- **`price + 1` with a text.** From `"3.50" + 1`, you get `"3.501"`.
- **A new `Pool` for each request.** After a short time, the database refuses new connections.
- **Showing the error message of the database to the user.** It contains the names of your tables.
- **The script does not end.** `pool.end()` is missing.

## Check yourself

1. Why does `numeric` arrive as text?
2. Where does the connection address belong?
3. What does `pool.query<Drink>` check?
4. How do you notice that an email already exists?

## Answers

1. JavaScript numbers are not exact. So no cent is lost.
2. In an environment variable, for example from `.env`, and never in Git.
3. Nothing. It is only a promise to TypeScript.
4. By the error code `23505` when adding.
