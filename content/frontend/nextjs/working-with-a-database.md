---
title: Working with a database
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Until now, your drinks were in a file. But orders, comments and guests come in while your app is running. They must be stored **safely**, even if the server restarts. For this you need a database.

## Think of the notebook at the counter

In a small shop, there is a notebook next to the till. Every order goes in there. In the evening, everything is still in it, even if the light went out. A variable in your code, on the other hand, is like something that you only remember in your head.

## Which database?

For learning, we use **SQLite**. It is a complete database in **one single file**, and it is already included in Node.js. You do not have to install or register anything.

You only need new types for TypeScript:

```bash
npm install -D @types/node@24
```

(Depending on your version of Node.js, the terminal shows a warning that SQLite is still *experimental*. For learning, this does not matter.)

For a real website, you will probably choose **PostgreSQL** (for example from Neon or Supabase). The way of thinking is the same, and at the end of this note, you will see what changes.

## Open it once

```ts
// lib/db.ts
import "server-only";
import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("shop.db", { timeout: 5000 });

db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);
```

- **`server-only`**: this file may never get into the browser.
- **`shop.db`** is the file with your data. Write it into `.gitignore`, because data does not belong into Git.
- **`timeout`**: if somebody else is writing at the moment, wait up to 5 seconds.
- **`CREATE TABLE IF NOT EXISTS`** creates the table the first time. In real projects, you do this with a separate step, a so-called **migration**.

## Questions in one place

Do not write SQL into your pages. Put all questions into their own file:

```ts
// lib/entries.ts
import "server-only";
import { connection } from "next/server";
import { db } from "@/lib/db";

export type Entry = { id: number; name: string; message: string };

export async function getEntries(): Promise<Entry[]> {
  await connection();
  const rows = db.prepare("SELECT id, name, message FROM entries ORDER BY id DESC LIMIT 50").all();
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), message: String(row.message) }));
}

export function addEntry(name: string, message: string): void {
  db.prepare("INSERT INTO entries (name, message) VALUES (?, ?)").run(name, message);
}
```

### What is `connection()` doing here?

SQLite is so quick that it answers **at once**, without `await`. Next.js then thinks: "This is fixed content", and reads it only **once, while your app is being built**. Your visitors would see the same old entries for ever!

`await connection()` says: "Wait until a visitor is really there." So the entries are read fresh each time. With other databases, you wait for the answer anyway, and then this line is often not necessary.

### Why the question marks?

This is the most important rule for databases. **Never** put a text from a visitor directly into the SQL:

```ts
// NEVER like this!
db.prepare(`SELECT * FROM entries WHERE name = '${name}'`);
```

If somebody enters `' OR '1'='1` as their name, they suddenly read everything. This is called **SQL injection**, and it is one of the oldest attacks on the internet.

With `?`, the database gets the question and the value **separately**. The value can then never become a command.

## Showing it

```tsx
// app/page.tsx
import { Suspense } from "react";
import { getEntries } from "@/lib/entries";

async function EntryList() {
  const entries = await getEntries();
  if (entries.length === 0) return <p>Nobody has written anything yet.</p>;

  return (
    <ul>
      {entries.map((entry) => (
        <li key={entry.id}>
          <strong>{entry.name}:</strong> {entry.message}
        </li>
      ))}
    </ul>
  );
}

export default function GuestBookPage() {
  return (
    <>
      <h1>Guest book</h1>
      <Suspense fallback={<p>Loading the entries…</p>}>
        <EntryList />
      </Suspense>
    </>
  );
}
```

The component asks the database directly. There is no API in between and no `fetch`. It is allowed because this code never leaves the server.

In the next note, you will add entries with a form.

## With PostgreSQL and an ORM

In bigger projects, people rarely write SQL by hand. They use an **ORM**, such as **Drizzle** or **Prisma**. It knows your tables and gives you the right types:

```ts
// This is how it looks with Drizzle
const entries = await db.select().from(entriesTable).orderBy(desc(entriesTable.id)).limit(50);
```

What changes:

| | SQLite in a file | PostgreSQL online |
| --- | --- | --- |
| Address | `"shop.db"` | `process.env.DATABASE_URL` |
| Waiting | No | `await` |
| Several servers at once | No | Yes |
| On Vercel and similar services | **No** | Yes |

The last line is important. Many hosting services give your app **no permanent disk**. After a while, the file `shop.db` would be gone. With your own server or a service with a disk, SQLite works well.

## What do I give away?

Take only the columns that you need, and make a small object from them. `SELECT *` and passing on everything is how private data gets into the browser by mistake.

This file with all the questions is called the **data access layer**. It is also the right place to check whether somebody **may** see something. More about this in *Login*.

## Common mistakes

- **A text from outside directly in the SQL.** Always use `?`.
- **Forgetting `connection()` with SQLite.** The page never changes.
- **`shop.db` in Git.**
- **Database code in a Client Component.** `server-only` protects you.

## Check yourself

1. Why is a variable not enough for orders?
2. What is SQL injection, and how do you prevent it?
3. Your entries never change in the finished version. What have you forgotten?
4. Why is SQLite in a file not good for every hosting service?

## Answers

1. After a restart, everything in variables is gone.
2. Somebody sneaks a command into your SQL with their input. Use placeholders (`?`), so that a value can never become a command.
3. `await connection()`. Without it, the data is read only while building.
4. Many services have no permanent disk, so the file is lost after some time.
