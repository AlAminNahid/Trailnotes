---
title: 'Project: expense tracker'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Where did the money go again? You build a small program for the terminal that stores your expenses and shows you a report each month.

## What you practise

Pool, parameters, transactions, migrations, error codes and SQL reports from TypeScript.

## What it can do

```text
node expenses.ts add 12.50 food "Lunch with Ali" 2027-01-05
node expenses.ts list 2027-01
node expenses.ts report 2027-01
node expenses.ts import january.csv
```

- Each expense has an amount, a category, a text and a day.
- A category can have a **budget** for each month. The report shows how much of it is used.
- `import` reads a file. If **one** line is wrong, **nothing** is imported.

## Plan first

Which tables do you need? Think about it: is a category only a text, or a table of its own? It has a budget, so it has a property. That speaks for a table.

**The files:**

| File | Job |
| --- | --- |
| `migrations/001_start.sql` | The tables |
| `migrate.ts` | From the note *Migrations*, unchanged |
| `pool.ts`, `transaction.ts` | From the note *Pools and transactions in code*, unchanged |
| `store.ts` | All questions to the database |
| `expenses.ts` | Reads the command and shows the result |

## Build it step by step

1. The tables, and run the migration.
2. `add`, first with fixed values.
3. `list` for one month.
4. `report` with the budget.
5. `import` in a transaction.

## Hints

- **A month:** from `'2027-01-01'` up to before `'2027-02-01'`. Let the database calculate the second one: `$1::date + interval '1 month'`.
- **The day** as text: `to_char(spent_on, 'YYYY-MM-DD')`. If you fetch a `date` directly, the driver makes a `Date` at midnight in *your* time zone. Later, this can become the day before.
- **An unknown category** breaks the foreign key: code `23503`.
- In the report, categories **without** expenses should appear too. So `LEFT JOIN`, with the month in `ON`.

## One solution

```sql
-- migrations/001_start.sql
CREATE TABLE categories (
  name   text PRIMARY KEY,
  budget numeric(10, 2) CHECK (budget > 0)
);

CREATE TABLE expenses (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category text NOT NULL REFERENCES categories (name),
  amount   numeric(10, 2) NOT NULL CHECK (amount > 0),
  note     text NOT NULL,
  spent_on date NOT NULL
);
CREATE INDEX expenses_day ON expenses (spent_on);

INSERT INTO categories VALUES ('food', 200), ('travel', 80), ('fun', 50), ('other', NULL);
```

The name of the category is the primary key here. This is an exception to the rule from *Choosing ids*: the list is short and fixed, and so the expenses are easy to read without a join.

```ts
// store.ts
import type { Pool, PoolClient } from "pg";
import { pool } from "./pool.ts";
import { inTransaction } from "./transaction.ts";

export type NewExpense = { amount: string; category: string; note: string; day: string };
export type Expense = NewExpense & { id: number };
export type ReportLine = { category: string; spent: string; budget: string | null; percent: number | null };

export async function addExpense(expense: NewExpense, db: Pool | PoolClient = pool): Promise<number> {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO expenses (amount, category, note, spent_on)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [expense.amount, expense.category, expense.note, expense.day],
  );
  return rows[0].id;
}

export async function addAll(expenses: NewExpense[]): Promise<void> {
  await inTransaction(async (client) => {
    for (const expense of expenses) await addExpense(expense, client);
  });
}

export async function listMonth(firstDay: string): Promise<Expense[]> {
  const { rows } = await pool.query<Expense>(
    `SELECT id, amount, category, note, to_char(spent_on, 'YYYY-MM-DD') AS day
     FROM expenses
     WHERE spent_on >= $1::date AND spent_on < $1::date + interval '1 month'
     ORDER BY spent_on, id`,
    [firstDay],
  );
  return rows;
}

export async function report(firstDay: string): Promise<ReportLine[]> {
  const { rows } = await pool.query<ReportLine>(
    `SELECT c.name AS category,
            COALESCE(sum(e.amount), 0)::numeric(10, 2) AS spent,
            c.budget,
            round(100 * COALESCE(sum(e.amount), 0) / c.budget)::int AS percent
     FROM categories c
     LEFT JOIN expenses e
       ON e.category = c.name
      AND e.spent_on >= $1::date AND e.spent_on < $1::date + interval '1 month'
     GROUP BY c.name
     ORDER BY spent DESC, c.name`,
    [firstDay],
  );
  return rows;
}
```

`addExpense` takes either the pool or one fixed connection. So the same function works alone **and** inside a transaction.

```ts
// expenses.ts
import { readFile } from "node:fs/promises";
import { DatabaseError } from "pg";
import { pool } from "./pool.ts";
import { addAll, addExpense, listMonth, report, type NewExpense } from "./store.ts";

const messages: Record<string, string> = {
  "23503": "This category does not exist.",
  "23514": "The amount must be greater than 0.",
  "22P02": "The amount is not a number.",
  "22007": "The date must look like 2027-01-31.",
  "22008": "This day does not exist.",
};

function firstDay(month: string | undefined): string {
  if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Write the month like 2027-01.");
  return `${month}-01`;
}

function parseLine(line: string, index: number): NewExpense {
  const [day, category, amount, ...note] = line.split(",");
  if (!day || !category || !amount) throw new Error(`Line ${index + 1} is not complete.`);
  return { day, category, amount, note: note.join(",") };
}

async function run([command, ...args]: string[]): Promise<void> {
  switch (command) {
    case "add": {
      const [amount, category, note, day] = args;
      if (!amount || !category || !note || !day) throw new Error("add <amount> <category> <text> <day>");
      console.log("Saved with number", await addExpense({ amount, category, note, day }));
      return;
    }
    case "list":
      for (const e of await listMonth(firstDay(args[0]))) {
        console.log(`${e.day}  ${e.amount.padStart(8)}  ${e.category.padEnd(7)} ${e.note}`);
      }
      return;
    case "report":
      for (const line of await report(firstDay(args[0]))) {
        const budget = line.budget ? `${line.percent}% of ${line.budget}` : "no budget";
        const warning = (line.percent ?? 0) > 100 ? "  TOO MUCH!" : "";
        console.log(`${line.category.padEnd(7)} ${line.spent.padStart(8)}  ${budget}${warning}`);
      }
      return;
    case "import": {
      if (!args[0]) throw new Error("import <file>");
      const text = await readFile(args[0], "utf8");
      const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
      await addAll(lines.map(parseLine));
      console.log(lines.length, "expenses imported");
      return;
    }
    default:
      throw new Error("Commands: add, list, report, import");
  }
}

try {
  await run(process.argv.slice(2));
} catch (error) {
  const known = error instanceof DatabaseError && error.code ? messages[error.code] : undefined;
  console.error("Error:", known ?? (error as Error).message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
```

A file to try it with, `january.csv`:

```csv
2027-01-02,food,54.20,Supermarket
2027-01-08,fun,62.00,Concert, second row
2027-01-20,travel,49.90,Train to Hamburg
```

## Try it out

```bash
node --env-file=.env migrate.ts
node --env-file=.env expenses.ts add 12.50 food "Lunch with Ali" 2027-01-05
node --env-file=.env expenses.ts import january.csv
node --env-file=.env expenses.ts list 2027-01
node --env-file=.env expenses.ts report 2027-01
```

```text
Done: 001_start.sql
Saved with number 1
3 expenses imported
2027-01-02     54.20  food    Supermarket
2027-01-05     12.50  food    Lunch with Ali
2027-01-08     62.00  fun     Concert, second row
2027-01-20     49.90  travel  Train to Hamburg
food       66.70  33% of 200.00
fun        62.00  124% of 50.00  TOO MUCH!
travel     49.90  62% of 80.00
other       0.00  no budget
```

Now the mistakes:

```text
Error: This category does not exist.
Error: The amount must be greater than 0.
Error: The amount is not a number.
Error: This day does not exist.
Error: Write the month like 2027-01.
```

**The hardest test:** a file with two good lines and one bad one. After that, `list` must show exactly the same as before.

## Look at it again

**Where is it checked?** The amount is checked by the database (`CHECK`), and the program only translates the message. For a program that you use yourself, this is enough. On a website, you check first in the app too, so that all the messages come at once.

**Why is there no `number` for the amount?** It comes as a text from the terminal, goes as a text to the database, and comes back as a text. So it is never inexact. All the adding is done by PostgreSQL.

## Checklist

- [ ] An unknown category gives a friendly message.
- [ ] A file with a wrong line changes nothing.
- [ ] Categories without expenses appear in the report.
- [ ] "Concert, second row" keeps its comma.
- [ ] `'); DROP TABLE expenses; --` as a text is simply stored.

## Make it better

- `delete <number>` and `budget <category> <amount>`.
- A comparison with the month before, with `lag`.
- Write tests for `store.ts`. For this, give all functions the database as a parameter.
- Make a website out of it with Next.js. `store.ts` can stay as it is.
