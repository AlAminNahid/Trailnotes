---
title: The data types of Redis
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A value is not always only a text. Redis knows several forms, and each one can do something special. If you choose the right one, the solution is often one single command.

## Think of containers in the kitchen

A glass for one thing, a drawer with compartments, a tray on which you stack things, a bag in which everything exists only once. You take what fits.

## Hash: an object with fields

```text
> HSET user:1 name Mina city Berlin points 10
(integer) 3
> HGET user:1 city
"Berlin"
> HINCRBY user:1 points 5
(integer) 15
> HGETALL user:1
1) "name"
2) "Mina"
3) "city"
4) "Berlin"
5) "points"
6) "15"
```

You can read or change **one** field without fetching the whole object. All values are texts. If you need a number, you must convert it in your app.

## List: one after the other

```text
> RPUSH kitchen "order 1" "order 2" "order 3"
(integer) 3
> LPOP kitchen
"order 1"
> LLEN kitchen
(integer) 2
> LRANGE kitchen 0 -1
1) "order 2"
2) "order 3"
```

- **`RPUSH`** adds on the right, and **`LPOP`** takes away on the left. So whoever came first is served first: a **queue**.
- `LRANGE … 0 -1` shows everything, from the first to the last.

For "the last 100 messages", there is a trick: after adding, cut the list off with `LTRIM messages -100 -1`.

## Set: each one only once

```text
> SADD online Mina Ali Sara
(integer) 3
> SADD online Mina
(integer) 0
> SISMEMBER online Ali
(integer) 1
> SCARD online
(integer) 3
```

- Adding Mina a second time gives `0`. She is already in it.
- **`SISMEMBER`** answers "Is he in it?" immediately, even with a million entries.
- **`SCARD`** counts.

With two sets, you can also ask what both have in common: `SINTER likes:mina likes:ali`.

## Sorted set: a ranking

Each entry has a number (a *score*), and Redis always keeps them sorted:

```text
> ZADD ranking 120 Mina 95 Ali 140 Sara
(integer) 3
> ZINCRBY ranking 30 Ali
"125"
> ZRANGE ranking 0 2 REV WITHSCORES
1) "Sara"
2) "140"
3) "Ali"
4) "125"
5) "Mina"
6) "120"
> ZREVRANK ranking Mina
(integer) 2
```

- **`ZRANGE … REV`**: from the highest to the lowest. The first three.
- **`ZREVRANK`**: "In which place is Mina?" The counting begins at 0, so 2 means third place.

In PostgreSQL, you would have to sort all the players for this. Here the answer is there at once, even with millions.

If you take the **time** as the number, you get a list of what happened in the last minute. You will need that soon.

## And there are more

| Type | For what? |
| --- | --- |
| **Stream** | A log of events that several programs read. A better queue |
| **JSON** | Whole objects, with access to single fields |
| **Bitmap** | Yes or no for millions of users, in very little memory |
| **HyperLogLog** | "About how many different visitors?" with only 12 KB |
| **Vector set** | Search by meaning, for AI |

You do not have to know them now. Only remember that they exist.

## An overview

| I want … | Type |
| --- | --- |
| one value, a counter, a remembered page | String |
| an object with fields | Hash |
| a queue | List or stream |
| "Is it in it?", each only once | Set |
| a ranking, or sorted by time | Sorted set |

## An expiry time for everything

`EXPIRE user:1 3600` works with every type. It then applies to the **whole** value: the whole list, the whole set. (For single fields in a hash, there is `HEXPIRE`.)

## Common mistakes

- **Storing an object as JSON text and changing one field.** You read, change and write, and somebody comes in between. Take a hash.
- **Lists that nobody cuts off.**
- **One gigantic value.** Deleting a list with 10 million entries holds everybody up. `UNLINK` does it in the background.
- **`WRONGTYPE` error.** You use a list command on a text. Mostly the same name is used for two things.

## Check yourself

1. Which type do you take for a ranking?
2. How do you build a queue with a list?
3. What happens if you add the same thing to a set twice?
4. What is the advantage of a hash over JSON text?

## Answers

1. A sorted set.
2. Add on one side (`RPUSH`) and take away on the other (`LPOP`).
3. It stays in there only once.
4. You can read and change single fields, in one safe step.
