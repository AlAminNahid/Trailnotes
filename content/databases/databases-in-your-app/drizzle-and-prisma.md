---
title: Drizzle and Prisma
reviewed: 2027-01-01
reviewEveryMonths: 3
---

Writing SQL in quotation marks has a disadvantage: TypeScript cannot check it. An **ORM** knows your tables. It suggests columns, finds typing mistakes and gives you the right types.

## Think of a phrasebook and an interpreter

- A **query builder** is a phrasebook: you say the sentence yourself, but it stops you from making mistakes.
- An **ORM** (object-relational mapper) is an interpreter: you say what you want, and it finds the words.

With both, it is good if you understand the foreign language. You can already do that. That is why this note comes only now.

## Drizzle: close to SQL

```bash
npm install drizzle-orm pg
npm install -D drizzle-kit
```

You describe the tables in TypeScript:

```ts
// schema.ts
import { integer, numeric, pgTable, text } from "drizzle-orm/pg-core";

export const drinks = pgTable("drinks", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: text().notNull().unique(),
  category: text().notNull(),
  price: numeric({ precision: 6, scale: 2 }).notNull(),
});

export const orderItems = pgTable("order_items", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  drinkId: integer("drink_id").notNull().references(() => drinks.id),
  quantity: integer().notNull(),
});
```

It is the same as `CREATE TABLE`, only in other words. This small file tells the tool where everything is:

```ts
// drizzle.config.ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
```

Two commands write the migration and run it:

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

(`drizzle-kit` reads your `.env` by itself.)

And now ask:

```ts
// queries.ts
import { and, desc, eq, lt, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { drinks, orderItems } from "./schema.ts";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

await db.insert(drinks).values([
  { name: "Latte", category: "coffee", price: "3.50" },
  { name: "Espresso", category: "coffee", price: "2.00" },
  { name: "Green tea", category: "tea", price: "2.80" },
]);
await db.insert(orderItems).values([
  { drinkId: 1, quantity: 2 },
  { drinkId: 1, quantity: 1 },
  { drinkId: 3, quantity: 1 },
]);

const cheap = await db
  .select({ name: drinks.name, price: drinks.price })
  .from(drinks)
  .where(and(eq(drinks.category, "coffee"), lt(drinks.price, "3")));
console.log(cheap);

const sold = sql<number>`sum(${orderItems.quantity})::int`;
const top = await db
  .select({ name: drinks.name, sold })
  .from(drinks)
  .innerJoin(orderItems, eq(orderItems.drinkId, drinks.id))
  .groupBy(drinks.id)
  .orderBy(desc(sold));
console.log(top);

await db.transaction(async (tx) => {
  await tx.update(drinks).set({ price: "3.70" }).where(eq(drinks.id, 1));
});

await pool.end();
```

```text
[ { name: 'Espresso', price: '2.00' } ]
[ { name: 'Latte', sold: 3 }, { name: 'Green tea', sold: 1 } ]
```

Can you read the SQL behind it? `select … from … where …`. If you write `drinks.prise`, your editor marks it immediately.

## Prisma: its own language for models

Prisma 8 came out at the end of 2026, and it looks **very different** from the versions before. Many tutorials still show the old one. You can recognise it by `@prisma/client` and `prisma.drink.findMany()`.

```bash
npm install -D prisma
npx prisma orm init --target postgres --authoring psl
```

The second command creates the files. You describe your data in `src/prisma/contract.prisma`:

```prisma
// use prisma-8

capabilities {
  +postgres18
  +postgresDriver
}

model Drink {
  id       Int     @id @default(autoincrement())
  name     String  @unique
  category String
  price    Decimal(precision: 6, scale: 2, as: string)
}
```

The first line is not a normal comment. Prisma needs it. Then come three steps:

```bash
npx prisma contract emit
npx prisma migration plan --name create_drinks
npx prisma db migrate
```

1. `contract emit` creates the types for your editor.
2. `migration plan` writes the migration.
3. `db migrate` runs it.

```ts
// prisma-queries.ts
import { db } from "./src/prisma/db.ts";

const Drink = db.orm.public.Drink;

await Drink.create({ name: "Latte", category: "coffee", price: "3.50" });
await Drink.create({ name: "Espresso", category: "coffee", price: "2.00" });

const coffees = await Drink
  .where({ category: "coffee" })
  .orderBy((drink) => drink.price.asc())
  .select("name", "price")
  .all();
console.log(coffees);

await db.close();
```

```text
[
  { name: 'Espresso', price: '2.00' },
  { name: 'Latte', price: '3.50' }
]
```

You write no `FROM` and no `JOIN`. For related data, there is `.include(…)`.

## Which one?

| | Plain SQL (`pg`) | Drizzle | Prisma |
| --- | --- | --- | --- |
| **How does it feel?** | SQL | SQL in TypeScript | Objects |
| **Are columns checked?** | No | Yes | Yes |
| **Migrations** | Your own tool | Included | Included |
| **Difficult reports** | Easy | Good | Sometimes you need SQL |
| **How much is new to learn?** | Nothing | A little | A little more |

My recommendation: if you like SQL, take **Drizzle**. If your team thinks in objects, take **Prisma**. In a small script, `pg` is enough.

In **all** of them, you may write SQL yourself for a difficult query. That is not cheating.

## What an ORM does not take off your hands

- **Indexes:** you must still know which ones you need.
- **N+1:** a loop with `await` inside stays slow.
- **Transactions:** you decide what belongs together.
- **Reading plans:** let it show you the SQL, and take `EXPLAIN`.

## Common mistakes

- **Learning the ORM and never SQL.** The first slow query stops you.
- **Running a generated migration without reading it.**
- **Following a tutorial for an old version.** Look at the date and the version number.
- **`sql.raw` with text from outside.** SQL injection again.

## Check yourself

1. What does an ORM do better than plain SQL in quotation marks?
2. How can you tell that a Prisma tutorial is too old for version 8?
3. What do you do before you run a generated migration?
4. Does an ORM protect you from slow queries?

## Answers

1. TypeScript knows the tables, suggests columns and finds typing mistakes.
2. It uses `@prisma/client` and commands such as `prisma.drink.findMany()`.
3. Read it, above all for deleted columns.
4. No. You still need indexes, and you must avoid queries in loops.
