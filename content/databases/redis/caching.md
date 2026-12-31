---
title: 'Caching: remembering results'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

The menu page asks the database the same thing a thousand times a minute, and the answer is always the same. A **cache** remembers it for a while.

## Think of asking the way

A tourist asks you for the station. You look at the map and tell them. One minute later, the next one asks. Do you look at the map again? No, you still know it. But if you still give the same answer after ten years, the station may have moved.

## The pattern: look first, then ask

This pattern is called **cache-aside**, and it is by far the most common one:

```text
1. Is it in the cache?   Yes -> use it, done.
2. No -> ask the database.
3. Put the answer into the cache, with an expiry time.
```

```bash
npm install redis
```

```ts
// cache.ts
import { createClient } from "redis";

export const redis = createClient({
  url: process.env.REDIS_URL ?? "redis://localhost:6379",
  disableOfflineQueue: true,
});
redis.on("error", (error) => console.error("Redis:", error.message));

const connecting = redis.connect();
connecting.catch(() => {});
await Promise.race([connecting, new Promise((resolve) => setTimeout(resolve, 2000))]);

export async function cached<T>(key: string, seconds: number, load: () => Promise<T>): Promise<T> {
  try {
    const hit = await redis.get(key);
    if (hit !== null) return JSON.parse(hit) as T;
  } catch (error) {
    console.error("Cache cannot be read:", (error as Error).message);
  }

  const value = await load();

  try {
    await redis.set(key, JSON.stringify(value), { EX: seconds });
  } catch (error) {
    console.error("Cache cannot be written:", (error as Error).message);
  }
  return value;
}
```

You write this function once, and then use it everywhere. `load` is what has to be done if nothing is in the cache.

Why the two `try` blocks? If Redis fails, your page should be **slower but still there**. With `disableOfflineQueue`, a command fails at once if there is no connection. Otherwise it would wait. `Promise.race` does the same for the start: wait for the connection, but for at most 2 seconds. Redis goes on trying in the background.

## Using it

```ts
// menu.ts
import { cached, redis } from "./cache.ts";

type Drink = { name: string; price: string };

async function loadMenu(): Promise<Drink[]> {
  console.log("  (asking the slow database)");
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [{ name: "Latte", price: "3.50" }];
}

const getMenu = () => cached("cache:menu", 60, loadMenu);

async function show(title: string) {
  const start = performance.now();
  const menu = await getMenu();
  console.log(title, menu[0].price, performance.now() - start > 100 ? "slow" : "fast");
}

await redis.del("cache:menu");
await show("First time:");
await show("Second time:");
await redis.del("cache:menu");
await show("After deleting:");
await redis.close();
```

```text
  (asking the slow database)
First time: 3.50 slow
Second time: 3.50 fast
  (asking the slow database)
After deleting: 3.50 slow
```

## The hard part: when is it old?

The price changes. For up to 60 seconds, the guests still see the old one. There are two answers, and mostly you take **both**:

**1. An expiry time.** Ask: "How old may this be?" The menu: 5 minutes. The weather: 10 minutes. The balance of an account: do not cache it at all.

**2. Delete it when something changes:**

```ts
await pool.query("UPDATE drinks SET price = $1 WHERE id = $2", [price, id]);
await redis.del("cache:menu");
```

First change the database, then delete. The next visitor loads it anew. **Delete, do not overwrite:** if two changes happen at the same time, the older one could otherwise win.

The expiry time is your safety net, in case you forget the deleting in one place.

## The dangerous mistake: the wrong person's data

```ts
const orders = await cached("cache:orders", 60, () => loadOrders(user.id));
```

Do you see it? The name is the same for everybody. Mina loads her orders, and then Ali sees **Mina's** orders. Everything on which the answer depends belongs **into the name**:

```ts
const orders = await cached(`cache:orders:${user.id}`, 60, () => loadOrders(user.id));
```

That is: the user, the language, the page number, the filters.

## When everybody comes at once

At 12:00:00, the menu expires. In the same second, 500 guests come. All of them find nothing in the cache, and all of them ask the database. This is called a **cache stampede**.

Remedies:

- **Different times:** not always 60 seconds, but 60 plus a random number. Then not everything expires at once.
- **Only one loads:** the first one takes a lock (see the next note), and the others wait briefly.

At the beginning, you do not need this. But remember the word.

## What is worth caching?

A cache is worth it if **all three** are true:

1. It is asked **often**.
2. The answer is **expensive** (slow, or it costs money).
3. It may be **a little old**.

If one of them is missing, leave it. Each cache is a second truth that can be wrong.

**First the index, then the cache.** A query that needs 2 seconds because an index is missing does not need a cache. It needs the index.

## In Next.js

There, `"use cache"` already does much of this for you. You need Redis in addition when several servers should share the same cache.

## Common mistakes

- **No expiry time.**
- **A name without the user id for personal data.**
- **The page breaks if Redis is gone.**
- **Dates:** after `JSON.parse`, a `Date` is only a text.

## Check yourself

1. What are the three steps of cache-aside?
2. The price was changed. How does the new one get onto the page?
3. What belongs into the name of a cached value?
4. When should you *not* cache?

## Answers

1. Look into the cache. If there is nothing, ask the database. Save the answer with an expiry time.
2. After the change, delete the value in the cache. At the latest, it comes when the time has expired.
3. Everything on which the answer depends, such as user, language and filters.
4. If it is rarely asked, if it is fast anyway, or if it must always be exactly right.
