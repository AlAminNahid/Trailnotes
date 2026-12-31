---
title: 'Migrations: changing tables safely'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You add a column to the database on your computer. How does the same change get to your colleague and to the real website? With **migrations**: small numbered files that contain each step.

## Think of the instructions for a wardrobe

"Step 1: put up the sides. Step 2: put in the shelves." If you are at step 5, you go on with 6. You never do step 3 twice, and you do not change the printed instructions afterwards.

## What does it look like?

```text
migrations/
├── 001_create_drinks.sql
├── 002_add_is_available.sql
└── 003_create_orders.sql
```

```sql
-- migrations/001_create_drinks.sql
CREATE TABLE drinks (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE,
  price numeric(6, 2) NOT NULL
);
```

```sql
-- migrations/002_add_is_available.sql
ALTER TABLE drinks ADD COLUMN is_available boolean NOT NULL DEFAULT true;
```

These files are in **Git**, together with the code. The database itself remembers in a small table which ones have already run.

## A tiny migration tool

There are good finished tools. But if you build one yourself once, you understand all of them:

```ts
// migrate.ts
import { readdir, readFile } from "node:fs/promises";
import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

await client.query("SELECT pg_advisory_lock(4711)");
await client.query(`
  CREATE TABLE IF NOT EXISTS migrations (
    name   text PRIMARY KEY,
    ran_at timestamptz NOT NULL DEFAULT now()
  )
`);

const done = await client.query<{ name: string }>("SELECT name FROM migrations");
const finished = new Set(done.rows.map((row) => row.name));
const files = (await readdir("migrations")).filter((file) => file.endsWith(".sql")).sort();

for (const file of files) {
  if (finished.has(file)) continue;
  const sql = await readFile(`migrations/${file}`, "utf8");
  try {
    await client.query("BEGIN");
    await client.query(sql);
    await client.query("INSERT INTO migrations (name) VALUES ($1)", [file]);
    await client.query("COMMIT");
    console.log("Done:", file);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Failed:", file, (error as Error).message);
    process.exitCode = 1;
    break;
  }
}

await client.end();
```

The first start:

```text
Done: 001_create_drinks.sql
Done: 002_add_is_available.sql
```

And again:

```text
(nothing left to do)
```

- **`pg_advisory_lock(4711)`** is a lock with a number that you choose. If two servers start at once, the second one waits.
- **Each file is one transaction.** Either all of it runs, or nothing. PostgreSQL can do this even with `CREATE TABLE`.
- **`break`**: if one fails, the next ones do not run.

(A few commands, such as `CREATE INDEX CONCURRENTLY`, cannot run inside a transaction. Real tools have a switch for that.)

## The most important rule

**Never change a migration that has already run somewhere.** Your colleague has already done step 2. If you change it, they will never notice. Write a **new** one: `004_…`.

## Changing a table while guests are there

On a real website, the old version of your app is still running for a few minutes while the new one starts. Both work with the same database! What happens if you rename a column?

```text
ALTER TABLE drinks RENAME COLUMN price TO base_price;
```

The old version asks for `price`, and every request fails.

So big changes are done in **several small steps**. This is called *expand and contract*:

1. **Add:** a new column `base_price`, which may be empty. Nobody notices.
2. **Write twice:** the new app fills both columns.
3. **Fill in the old rows,** in small portions.
4. **Switch over:** the app reads only `base_price`.
5. **Clean up:** days later, you delete `price`.

It looks laborious. But at each moment, everything works, and you can go back at each step.

## What is harmless, and what is dangerous?

| Change | Risk |
| --- | --- |
| A new table | None |
| A new column, empty or with a fixed `DEFAULT` | None |
| `NOT NULL` on an existing column | It checks every row and blocks meanwhile |
| Renaming or deleting a column | Old code breaks |
| Changing a type | Often the whole table is written again |
| An index | Blocks writing. Take `CONCURRENTLY` |

Always begin with `SET lock_timeout = '3s';`, so that a waiting migration does not stop your whole website.

## Finished tools

- **Drizzle Kit** and **Prisma** write the SQL file for you by comparing your code with the last state. **Read it** before you run it! If you rename a column, a tool can also believe that you want to delete one and add another. Then the data are gone.
- **node-pg-migrate** and **dbmate** work with files that you write yourself.

## Common mistakes

- **Changing tables on the real database by hand.** Nobody knows about it, and with the next one it breaks.
- **Changing old migrations.**
- **Deleting a column and changing the code at the same time.**
- **No backup before a big migration.**

## Check yourself

1. How does the database know which migrations have run?
2. There is a mistake in migration 2, which your colleague has already run. What do you do?
3. Why is each migration in a transaction?
4. Why do you not simply rename a column on a real website?

## Answers

1. It has a table with the names of the finished files.
2. Write a new migration that repairs it.
3. So that never only half of it runs.
4. The old version of the app is still running and asks for the old name.
