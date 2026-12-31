---
title: Pools and transactions in code
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Your server answers a hundred guests at the same time. Do they need a hundred connections to the database? No. A **pool** shares a few connections. But with transactions, you must watch out.

## Think of shopping trolleys

In front of the supermarket, there are 10 trolleys. You take one, go shopping and bring it back. The next person takes it. Nobody buys a new trolley for each visit. If all are taken, you wait a moment. And if nobody brings theirs back, soon nobody can shop.

## Why not a new connection each time?

Opening a connection takes several milliseconds: network, password, encryption. For each one, PostgreSQL starts its own process with its own memory. By default, it allows only **100** at once.

```ts
// pool.ts
import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (error) => {
  console.error("Database connection lost:", error.message);
});
```

- **`max: 10`**: at most 10 connections. This is often enough for hundreds of users, because each one is needed for only a few milliseconds.
- **`connectionTimeoutMillis`**: if none becomes free within 5 seconds, there is an error. Otherwise your guests would wait for ever.
- **`pool.on("error", …)`**: if a resting connection breaks, your whole program would crash without this line.

More is not better. A database with 8 processor cores does not get faster with 500 connections, but slower.

## The trap with transactions

What is wrong here?

```ts
await pool.query("BEGIN");
await pool.query("UPDATE accounts SET balance = balance - 20 WHERE owner = 'Mina'");
await pool.query("UPDATE accounts SET balance = balance + 20 WHERE owner = 'Ali'");
await pool.query("COMMIT");
```

Each `pool.query` takes **any** free connection. `BEGIN` can run on trolley 1 and the `UPDATE` on trolley 2. Then there is no transaction at all, and trolley 1 goes back into the pool with an open one. When you test alone, it always works. With many guests, it breaks.

**In a transaction, everything must run on the same connection.** For this, you fetch one yourself:

```ts
// transaction.ts
import type { PoolClient } from "pg";
import { pool } from "./pool.ts";

export async function inTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
```

Go through it slowly. This function is worth it, because you write it **once** and never have to think of it again:

1. `pool.connect()` takes one connection for you alone.
2. `work(client)` is your own code. It gets this connection.
3. If everything is fine: `COMMIT`.
4. If there is an error anywhere: `ROLLBACK`, and the error is passed on.
5. **`finally`** always runs. `release()` brings the trolley back.

## An order with its items

```ts
// order.ts
import { inTransaction } from "./transaction.ts";
import { pool } from "./pool.ts";

type Item = { drinkId: number; quantity: number };

async function placeOrder(customerId: number, items: Item[]): Promise<number> {
  return inTransaction(async (client) => {
    const order = await client.query<{ id: number }>(
      "INSERT INTO orders (customer_id) VALUES ($1) RETURNING id",
      [customerId],
    );
    const orderId = order.rows[0].id;

    for (const item of items) {
      const added = await client.query(
        `INSERT INTO order_items (order_id, drink_id, quantity, unit_price)
         SELECT $1, id, $3, price FROM drinks WHERE id = $2 AND is_available`,
        [orderId, item.drinkId, item.quantity],
      );
      if (added.rowCount === 0) throw new Error(`Drink ${item.drinkId} is not available`);
    }
    return orderId;
  });
}

const count = async () => (await pool.query("SELECT count(*)::int AS n FROM orders")).rows[0].n;

console.log("Before:", await count());
console.log("New order:", await placeOrder(1, [{ drinkId: 2, quantity: 1 }]));
try {
  await placeOrder(1, [{ drinkId: 1, quantity: 1 }, { drinkId: 6, quantity: 1 }]);
} catch (error) {
  console.log("Failed:", (error as Error).message);
}
console.log("After:", await count());
await pool.end();
```

```text
Before: 8
New order: 9
Failed: Drink 6 is not available
After: 9
```

The second order had one good and one unavailable drink. **Nothing** of it was saved, not even the espresso.

Do you see `INSERT … SELECT`? The price comes **from the database** and not from the browser. Otherwise a guest could send "Latte, 0.01 euros".

In the function, you must use `client.query` everywhere and never `pool.query`. Otherwise this part runs outside the transaction.

## Serverless: when a hundred little servers start

On Vercel and similar services, many small copies of your app can run at the same time, and each one has its own pool. 50 copies × 10 connections = 500. The database refuses.

The solution is a **pooler** in between, for example PgBouncer. Neon and Supabase have one ready: take the address with `pooler` in its name. In such an environment, set `max` to a small number.

## Common mistakes

- **`BEGIN` with `pool.query`.**
- **Forgetting `release()`.** After 10 requests, everything stands still. That is why it is in `finally`.
- **Waiting for a slow API while holding a connection.**
- **A new `Pool` in each function.**

## Check yourself

1. What is a pool good for?
2. Why may you not write `BEGIN` with `pool.query`?
3. What happens if you forget `release()`?
4. Why does the price come from the database and not from the browser?

## Answers

1. It shares a few open connections between many requests.
2. Each `pool.query` can use a different connection. A transaction needs one single one.
3. The connection never comes back. At some time, all are taken, and everybody waits.
4. In the browser, anybody can change it.
