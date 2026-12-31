---
title: Finding and fixing slow queries
reviewed: 2027-01-01
reviewEveryMonths: 12
---

You can read a plan. But **which** query is the slow one? And what do you do when an index is not enough? Here are the five most frequent cases.

## Think of a doctor

A good doctor does not prescribe anything before the examination. First: where does it hurt? Then measure. Then **one** medicine. Then check whether it helped.

## Finding them

The extension `pg_stat_statements` counts how often each query runs, and how long it takes. Many cloud services have it switched on already:

```sql
SELECT query, calls, round(mean_exec_time) AS ms_each, round(total_exec_time) AS ms_total
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;
```

Sort by the **total** time. A query with 5 milliseconds that runs a million times is worse than one with 2 seconds that runs once a day.

## Case 1: the query in a loop (N+1)

This is the most frequent mistake in apps, and it does not even look like an SQL problem:

```ts
const orders = await sql("SELECT * FROM orders LIMIT 100");
for (const order of orders) {
  order.customer = await sql("SELECT * FROM customers WHERE id = $1", [order.customer_id]);
}
```

1 query for the list, and then 100 more. Each one is fast, but each one travels to the database and back. With 2 milliseconds on the way, that is 200 milliseconds only for waiting.

One join is enough:

```sql
SELECT o.id, o.status, c.name
FROM orders o
LEFT JOIN customers c ON c.id = o.customer_id
ORDER BY o.id
LIMIT 3;
```

```text
 id | status | name
----+--------+------
  1 | paid   | Mina
  2 | paid   | Ali
  3 | paid   | Mina
(3 rows)
```

With ORMs, this happens easily without you noticing. Let your app write down the queries while you develop, and count them.

## Case 2: page 5000

You know `LIMIT 20 OFFSET 100000`. The database must read 100 020 rows and throw 100 000 of them away. See for yourself:

```sql
CREATE TABLE posts AS
SELECT n AS id, 'Post ' || n AS title FROM generate_series(1, 500000) AS n;
ALTER TABLE posts ADD PRIMARY KEY (id);
ANALYZE posts;

EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF)
SELECT * FROM posts ORDER BY id LIMIT 20 OFFSET 400000;
```

```text
SELECT 500000
ALTER TABLE
ANALYZE
                                 QUERY PLAN
----------------------------------------------------------------------------
 Limit (actual rows=20.00 loops=1)
   ->  Index Scan using posts_pkey on posts (actual rows=400020.00 loops=1)
         Index Searches: 1
 Planning Time: 0.038 ms
 Execution Time: 16.259 ms
(5 rows)
```

The better way: **remember the last one that you showed**, and go on from there:

```sql
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF, TIMING OFF)
SELECT * FROM posts WHERE id > 400000 ORDER BY id LIMIT 20;
```

```text
                               QUERY PLAN
------------------------------------------------------------------------
 Limit (actual rows=20.00 loops=1)
   ->  Index Scan using posts_pkey on posts (actual rows=20.00 loops=1)
         Index Cond: (id > 400000)
         Index Searches: 1
 Planning Time: 0.036 ms
 Execution Time: 0.010 ms
(6 rows)
```

This is called **keyset pagination** (or *cursor pagination*). It is equally fast on every page. The disadvantage: you can only go "further", and not jump to page 5000. For a feed, this is ideal.

## Case 3: fetching too much

```sql
SELECT * FROM articles;
```

The whole text of 10 000 articles travels through the network, although you show only 20 titles. Name the columns, and **always** set a `LIMIT` for lists.

## Case 4: counting everything

`SELECT count(*) FROM posts` must look at every row, or at every entry of an index. With 100 million rows, that takes long. Do you need the exact number? Google writes "about 2 million results" too. An estimate comes at once:

```sql
SELECT reltuples::bigint AS estimate FROM pg_class WHERE relname = 'posts';
```

```text
 estimate
----------
   500000
(1 row)
```

And for "Is there more?", simply fetch 21 rows and show 20.

## Case 5: dead rows

With `UPDATE`, PostgreSQL does not overwrite the old row. It writes a new one and leaves the old one lying there. A cleaner, **autovacuum**, tidies up in the background. You should know that it exists, and never switch it off.

If a table is *much* too big after a large deletion, version 19 has the command `REPACK`. It builds the table anew.

## When the database is not guilty

The query takes 3 ms, but the page needs 2 seconds? Then look elsewhere: too many queries one after the other, a slow network, too much JavaScript. Measure **in your app** how long each query takes.

## If everything is right and it is still too slow

In this order:

1. **Fewer questions:** remember results for a short time (see the group *Redis*).
2. **Calculate in advance:** a *materialized view* stores the result of a big query.
3. **A bigger server.** Often cheaper than a week of work.
4. **Copies for reading, or splitting up.** See *Scaling* in the System Design roadmap.

## Common mistakes

- **Optimizing without measuring.**
- **Fixing the slowest query and not the most expensive one.** Think about the total time.
- **Building a cache around a query that only needs an index.**

## Check yourself

1. What is the N+1 problem?
2. Why is a big `OFFSET` slow?
3. How does keyset pagination work?
4. Why do you sort by the *total* time?

## Answers

1. One query for a list, and then one more for each entry. A join does it in one.
2. The database must read all the skipped rows and throw them away.
3. You remember the last id that was shown and ask for `WHERE id > …`.
4. A quick query that runs a million times can cost more than one slow one.
