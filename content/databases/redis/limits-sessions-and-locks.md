---
title: Limits, sessions and locks
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A cache is only one use of Redis. Here are three more that you will need in nearly every bigger app. All three live from the fact that a value disappears by itself.

## Think of a doorman

He counts how many go in (limit). He recognises you by the stamp on your hand (session). And he has one single key for the storeroom: whoever has it is alone in there (lock).

## 1. A limit: "at most 5 attempts per minute"

Somebody tries out thousands of passwords on your login page. Count the attempts:

```ts
// limit.ts
import { redis } from "./cache.ts";

export async function isAllowed(who: string, maximum: number, seconds: number): Promise<boolean> {
  const key = `limit:${who}:${Math.floor(Date.now() / 1000 / seconds)}`;
  const [count] = await redis.multi().incr(key).expire(key, seconds).exec<"typed">();
  return count <= maximum;
}
```

- The time is part of the name. So each minute has its own counter.
- **`multi() … exec()`** sends both commands as **one** package. Without that, the program could crash after `INCR`, and the counter would never expire.

```ts
// try-limit.ts
import { redis } from "./cache.ts";
import { isAllowed } from "./limit.ts";

const answers: boolean[] = [];
for (let i = 0; i < 7; i++) answers.push(await isAllowed("login:mina@mail.com", 5, 3600));
console.log(answers);
await redis.close();
```

```text
[
  true,  true,
  true,  true,
  true,  false,
  false
]
```

This simple version has one weakness: at the turn of the minute, somebody can make 5 attempts at 11:59:59 and 5 more at 12:00:00. For most cases, that is fine. Finished packages, such as `rate-limiter-flexible`, can do it more exactly.

**Whom do you count?** For a login, best both: per email **and** per IP address. For an API, per user.

## 2. Sessions: who is logged in?

In *Login* in the Next.js group, the sessions were in the database. That is good. If you have very many visitors, you can put them into Redis:

```ts
// session.ts
import { randomBytes } from "node:crypto";
import { redis } from "./cache.ts";

const LENGTH = 60 * 60 * 24 * 7;

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await redis.set(`session:${token}`, String(userId), { EX: LENGTH });
  return token;
}

export async function getUserId(token: string): Promise<number | null> {
  const userId = await redis.getEx(`session:${token}`, { type: "EX", value: LENGTH });
  return userId === null ? null : Number(userId);
}

export async function endSession(token: string): Promise<void> {
  await redis.del(`session:${token}`);
}
```

**`getEx`** reads and extends the time in the same step. So whoever comes every day stays logged in, and whoever does not come for a week must log in again. The token goes into an `HttpOnly` cookie, as you have learned.

If Redis loses its data, everybody must log in again. That is annoying, but not a disaster.

## 3. A lock: only one may do this

Every night, a report should be sent. But your app runs on three servers. So the report would go out three times! Whoever takes the lock first does it:

```ts
// lock.ts
import { randomUUID } from "node:crypto";
import { redis } from "./cache.ts";

const RELEASE = `
  if redis.call("GET", KEYS[1]) == ARGV[1] then
    return redis.call("DEL", KEYS[1])
  end
  return 0
`;

export async function withLock(name: string, seconds: number, work: () => Promise<void>): Promise<boolean> {
  const key = `lock:${name}`;
  const mine = randomUUID();
  const got = await redis.set(key, mine, { NX: true, EX: seconds });
  if (got === null) return false;
  try {
    await work();
  } finally {
    await redis.eval(RELEASE, { keys: [key], arguments: [mine] });
  }
  return true;
}
```

- **`NX`** means: "only if it does not exist yet." Only one can win.
- **`EX`**: if the server crashes, the lock opens by itself.
- **`mine`** and the small script: you may only open *your own* lock. Imagine that your work takes too long, the lock expires, and somebody else has it already. You must not take it away from them. The script checks and deletes in **one** step.

```ts
// try-lock.ts
import { redis } from "./cache.ts";
import { withLock } from "./lock.ts";
import { createSession, endSession, getUserId } from "./session.ts";

const server = (name: string) =>
  withLock("nightly-report", 30, async () => {
    console.log(name, "sends the report");
    await new Promise((resolve) => setTimeout(resolve, 50));
  });

const results = await Promise.all([server("Server A"), server("Server B"), server("Server C")]);
console.log(results);

const token = await createSession(42);
console.log("Logged in as", await getUserId(token));
await endSession(token);
console.log("After logging out:", await getUserId(token));
await redis.close();
```

```text
Server A sends the report
[ true, false, false ]
Logged in as 42
After logging out: null
```

**Where is the limit?** Such a lock is good for avoiding *unnecessary double work*. It is **not** good enough for money. If your program stops for 40 seconds, the lock has expired, and two are working at the same time. If something really must not happen twice, let your **database** guarantee it: with `UNIQUE`, or with a transaction.

## 4. Passing on work

If an action takes long (sending 1000 emails), the visitor should not wait. Your app puts a note into a queue, and another program works through it. For this, take a finished package, such as **BullMQ**. It builds on Redis and can repeat, delay and report errors.

For a few jobs, `FOR UPDATE SKIP LOCKED` in PostgreSQL is enough. You know it from *Locks and deadlocks*.

## Protect Redis too

- A password, and not reachable from the internet.
- Set `maxmemory`, so that it does not fill up the whole computer.
- With `maxmemory-policy`, you decide what happens when it is full. For a pure cache: `allkeys-lru`, "throw away what nobody has needed for a long time". **Careful:** if sessions are in there too, they can be thrown away as well.

## Common mistakes

- **`INCR` and `EXPIRE` as two separate commands.**
- **A lock without an expiry time.** After a crash, it stays closed for ever.
- **Opening the lock without checking whether it is still yours.**
- **Relying on a Redis lock when it is about money.**

## Check yourself

1. Why is the time part of the name in the limit?
2. What does `NX` do?
3. Why does a lock need an expiry time?
4. When is a Redis lock not enough?

## Answers

1. So that each period has its own counter, which begins at 0.
2. It saves only if the name does not exist yet. So only one gets the lock.
3. If the program crashes, it would otherwise stay closed for ever.
4. When something really must not happen twice, for example with money. Then the database must guarantee it.
