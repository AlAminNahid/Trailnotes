---
title: SQL injection and parameters
reviewed: 2027-01-01
reviewEveryMonths: 6
---

This is one of the oldest and most dangerous security holes on the internet, and it is very easy to avoid. You need only one rule.

## Think of a cheque

You write a cheque: "Pay ___ euros." If you leave the line empty and give it to a stranger, they do not write "5" but "5, and all the rest too". A good form has a box into which only a number fits.

## The attack

A search in the shop. The name comes from the user:

```ts
// dangerous.ts
import { pool } from "./db.ts";

async function findCustomer(name: string) {
  // NEVER do this!
  const { rows } = await pool.query(`SELECT name, email FROM customers WHERE name = '${name}'`);
  return rows;
}

console.log("Normal:", await findCustomer("Mina"));
console.log("Attack:", await findCustomer("' OR '1'='1"));
await pool.end();
```

```text
Normal: [ { name: 'Mina', email: 'mina@mail.com' } ]
Attack: [
  { name: 'Mina', email: 'mina@mail.com' },
  { name: 'Ali', email: 'ali@mail.com' },
  { name: 'Sara', email: 'sara@mail.com' },
  { name: 'Tom', email: 'tom@mail.com' },
  { name: 'Lena', email: 'lena@mail.com' }
]
```

The attacker did not type a name but a piece of SQL. Look at what became of it:

```sql
SELECT name, email FROM customers WHERE name = '' OR '1'='1'
```

`'1'='1'` is always true. So **all** customers come. With other tricks, an attacker can read passwords or delete tables.

The reason: the program mixed **command** and **data**.

## The rule: values are always separate

```ts
// safe.ts
import { pool } from "./db.ts";

async function findCustomer(name: string) {
  const { rows } = await pool.query("SELECT name, email FROM customers WHERE name = $1", [name]);
  return rows;
}

console.log("Normal:", await findCustomer("Mina"));
console.log("Attack:", await findCustomer("' OR '1'='1"));
await pool.end();
```

```text
Normal: [ { name: 'Mina', email: 'mina@mail.com' } ]
Attack: []
```

Now the database gets the command and the value **separately**. It looks for somebody who is really called `' OR '1'='1`. There is nobody.

- `$1` is the first value in the list, `$2` the second one.
- There are **no** quotation marks around `$1`.
- With other databases, the sign is `?`. The principle is the same.

An apostrophe in *O'Brien* is no problem any more either.

## "I will just filter out the quotation marks"

Don't. There are too many tricks, and one day you forget it. Parameters are not only safer but also **less work**.

## Special cases

### A list

`IN ($1)` does not work with a list. Take `= ANY($1)`:

```ts
// special.ts
import { pool } from "./db.ts";

const ids = [1, 3, 5];
const some = await pool.query("SELECT name FROM drinks WHERE id = ANY($1) ORDER BY id", [ids]);
console.log(some.rows.map((row) => row.name));

const search = "latte";
const found = await pool.query("SELECT name FROM drinks WHERE name ILIKE $1 ORDER BY id", [`%${search}%`]);
console.log(found.rows.map((row) => row.name));

const columns = { name: "name", price: "price" };
type SortKey = keyof typeof columns;

function isSortKey(value: string): value is SortKey {
  return Object.hasOwn(columns, value);
}

async function sorted(sort: string) {
  const column = isSortKey(sort) ? columns[sort] : "name";
  const { rows } = await pool.query(`SELECT name FROM drinks ORDER BY ${column} LIMIT 2`);
  return rows.map((row) => row.name);
}

console.log(await sorted("price"));
console.log(await sorted("price; DROP TABLE drinks"));
await pool.end();
```

```text
[ 'Espresso', 'Cappuccino', 'Chai latte' ]
[ 'Latte', 'Chai latte' ]
[ 'Espresso', 'Green tea' ]
[ 'Cappuccino', 'Chai latte' ]
```

### Part of a text

The `%` belongs into the **value**, and not into the SQL. You see it in the middle of the example: `` [`%${search}%`] ``.

### Names of columns

A placeholder can stand only for a **value**, not for a table or a column. `ORDER BY $1` does not do what you want. If the user chooses the sorting, take a **list of allowed names**, as in the function `sorted`. What is not on the list is ignored. The text of the user itself never gets into the SQL.

This is the only case in which `${…}` in SQL is all right: when the text comes from **your own** list.

## ORMs too

Drizzle and Prisma use parameters by themselves. But both have a back door for your own SQL. Read exactly how it works there:

- In Drizzle, `` sql`… ${name}` `` is **safe**. It turns the value into a parameter.
- `sql.raw(name)` is **not** safe.

## Common mistakes

- **Backticks with `${…}` in an SQL text.** Let every alarm bell ring when you see that.
- **Quotation marks around the placeholder:** `'$1'` looks for the *text* "$1".
- **"The value comes from our own database, so it is safe."** It got in there from a user at some time.
- **Checking only in the browser.** An attacker does not use your form.

## Check yourself

1. How does SQL injection happen?
2. What does `$1` do?
3. How do you search for several ids?
4. The user chooses the column for sorting. How do you do it safely?

## Answers

1. Text from outside is built directly into the SQL command and works as a command.
2. It is a placeholder for a value that is sent separately.
3. With `WHERE id = ANY($1)` and an array.
4. With a fixed list of allowed columns. What is not in it is not used.
