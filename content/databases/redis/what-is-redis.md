---
title: 'What is Redis?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

**Redis** keeps its data in memory and not on the disk. That is why it is extremely fast. It does not replace your database. It helps it.

## Think of your desk

The archive is in the cellar: big, safe, but you have to walk there. On your desk is what you need right now. There is little space, but you only have to reach out. PostgreSQL is the cellar, and Redis is the desk.

## A name and a value

Redis is a **key and value** database. Each value has a name (a *key*), and you ask for it with exactly this name. There are no tables and no joins.

Start it with Docker:

```bash
docker run --name cafe-redis -p 6379:6379 -d redis:8
docker exec -it cafe-redis redis-cli
```

And try it:

```text
> SET greeting "Hello, Mina"
OK
> GET greeting
"Hello, Mina"
> GET something-else
(nil)
> DEL greeting
(integer) 1
> EXISTS greeting
(integer) 0
```

- **`SET`** saves, and **`GET`** reads.
- **`(nil)`** means: there is nothing under this name.
- **`DEL`** deletes, and tells you how many were deleted.

In JavaScript, you know this as a `Map`. The difference: all your servers use **the same** Redis.

## The best trick: things that disappear by themselves

You can give each value an expiry time:

```text
> SET code:mina 481516 EX 300
OK
> TTL code:mina
(integer) 300
```

`EX 300` means: after 300 seconds, it is gone. `TTL` (time to live) shows how many seconds are left. Nobody has to clean up.

This is ideal for everything that is valid only for a short time: login codes, sessions, remembered results.

## Good names

There are no folders, but there is a custom: parts are separated by a colon.

```text
user:42:name
cache:menu:de
session:9f2c...
```

At a glance, you can see what belongs together.

## Counting

```text
> INCR visits:2027-01-05
(integer) 1
> INCR visits:2027-01-05
(integer) 2
> INCRBY visits:2027-01-05 10
(integer) 12
```

`INCR` raises a number by 1. If it does not exist yet, it begins at 0. Even if a thousand servers do this at once, **no visit is lost**. Redis carries out one command after the other.

## What do people use it for?

| Task | Why Redis? |
| --- | --- |
| **Cache**: remember results | Fast, and expires by itself |
| **Sessions** | Needed on every page view |
| **Limits**: "at most 5 attempts per minute" | Safe counting with expiry |
| **Rankings** | It has a type of its own for that |
| **Queues** | Pass on work to other servers |

## What is it *not* good for?

- **As the only place for important data.** Memory is lost when the power fails. Redis can save to the disk as well, but the last second can still be missing.
- **For questions such as "all customers from Berlin".** You must know the name of the value.
- **For more data than fit into memory.** Memory is expensive.

A good rule: **if Redis were empty tomorrow, your app should be slower, but not broken.**

## Do I need Redis at all?

At the beginning, mostly not. PostgreSQL with a good index answers in one millisecond. Take Redis when

- the *same* heavy query runs again and again,
- or you have several servers that must share something short-lived.

There is also **Valkey**, a free version that developed from Redis. The commands in this group work there in the same way.

## Common mistakes

- **Values without an expiry time.** The memory fills up slowly until nothing works any more.
- **`KEYS *` on a real server.** It looks through everything, and everybody else waits. Take `SCAN`.
- **Redis without a password on the internet.**

## Check yourself

1. Why is Redis so fast?
2. What does `EX 60` do?
3. Why are no visits lost with `INCR`?
4. What should happen to your app if Redis is suddenly empty?

## Answers

1. The data are in memory and not on the disk.
2. The value disappears after 60 seconds.
3. Redis carries out the commands one after the other, and reading and raising are one single step.
4. It should be slower, but still work.
