---
title: How an index works
reviewed: 2027-01-01
reviewEveryMonths: 12
---

With ten rows, everything is fast. With a million rows, a query can take a hundred times longer than it needs to. The most important remedy is an **index**.

## Think of the back of a cookbook

You are looking for all recipes with *cinnamon* in a thick cookbook. Without an index, you turn over every page. With the list at the back, you look under C and read: "pages 41, 118, 203". You go there directly.

A database index is exactly this list: **sorted values with the place where the row is.**

## A big table

To see something, we need many rows. `generate_series` counts from 1 to a million:

```sql
CREATE TABLE sales AS
SELECT n AS id,
       (n * 7919::bigint) % 50000 + 1                AS customer_id,
       timestamptz '2025-01-01 00:00+00' + n * interval '1 minute' AS sold_at,
       (n % 500 + 100) / 100.0                       AS amount
FROM generate_series(1, 1000000) AS n;
ANALYZE sales;
```

`ANALYZE` lets the database look at the new data, so that it can plan well.

## Without an index

`EXPLAIN ANALYZE` runs a query and shows **how** it was done:

```sql
SET max_parallel_workers_per_gather = 0;
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF) SELECT * FROM sales WHERE customer_id = 1234;
```

```text
SET
                            QUERY PLAN
------------------------------------------------------------------
 Seq Scan on sales (actual time=1.698..64.867 rows=20.00 loops=1)
   Filter: (customer_id = 1234)
   Rows Removed by Filter: 999980
 Planning Time: 0.051 ms
 Execution Time: 64.875 ms
(5 rows)
```

Look at only two things:

- **`Seq Scan`** (sequential scan): the database read the whole table, row by row. `Rows Removed by Filter` shows how many rows were in vain.
- **`Execution Time`**: how long it took.

(Your times will be different. The first line switches off the helpers with which PostgreSQL shares big work. So the plan is easier to read.)

## With an index

```sql
CREATE INDEX sales_customer ON sales (customer_id);
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF) SELECT * FROM sales WHERE customer_id = 1234;
```

```text
CREATE INDEX
                                       QUERY PLAN
-----------------------------------------------------------------------------------------
 Bitmap Heap Scan on sales (actual time=0.023..0.033 rows=20.00 loops=1)
   Recheck Cond: (customer_id = 1234)
   Heap Blocks: exact=20
   ->  Bitmap Index Scan on sales_customer (actual time=0.018..0.018 rows=20.00 loops=1)
         Index Cond: (customer_id = 1234)
         Index Searches: 1
 Planning Time: 0.123 ms
 Execution Time: 0.040 ms
(8 rows)
```

The word **`Index`** appears, and the time is many times shorter. The query is the same. You did not have to change it. The database decides by itself whether to use the index.

## Why is it so fast? The tree

The index is a **B-tree**. Think of the game "guess my number from 1 to 1000": you ask "bigger than 500?", then "bigger than 750?". Each question throws away a large part.

```text
                 [ 1 … 25000 … 50000 ]
                 /                    \
       [ 1 … 12000 ]              [ 25000 … 37000 ]
        /        \                  /          \
     rows       rows             rows          rows
```

In reality, each node has hundreds of branches. That is why **three to four steps** are enough even for a million rows. This is *O(log n)*, as you know it from the Algorithms roadmap.

## What an index can also do

Because the values are **sorted**, it helps with more than `=`:

| Query | Does the index help? |
| --- | --- |
| `WHERE customer_id = 5` | Yes |
| `WHERE sold_at > '2026-01-01'` | Yes, if only a small part fits |
| `ORDER BY sold_at DESC LIMIT 10` | Yes, it is already sorted |
| `JOIN … ON s.customer_id = c.id` | Yes |
| `WHERE name LIKE 'Lat%'` | Yes, with a special option |
| `WHERE name LIKE '%latte%'` | No. You do not know where it begins |

## An index is not free

- **Writing gets slower.** With each `INSERT`, all the indexes must be updated too.
- **It needs space.**

```sql
SELECT pg_size_pretty(pg_table_size('sales'))              AS table_size,
       pg_size_pretty(pg_relation_size('sales_customer'))  AS index_size;
```

```text
 table_size | index_size
------------+------------
 58 MB      | 7600 kB
(1 row)
```

So you do not create one for every column, but for those that you **search** by.

## You already have some

For each `PRIMARY KEY` and each `UNIQUE`, PostgreSQL creates an index by itself. Without it, it could not check quickly whether a value is already there.

For **foreign keys**, it does not. Nearly always you create this index yourself.

## Common mistakes

- **No index on the foreign key.** The most frequent cause of slow apps.
- **An index on every column.** Reading does not get any faster, but writing gets slower.
- **Testing with ten rows.** There, the database rightly ignores the index: the whole table is one page.

## Check yourself

1. What is a `Seq Scan`?
2. Why does an index make writing slower?
3. Which columns get an index automatically?
4. Do you have to change your query so that the index is used?

## Answers

1. The database reads the whole table, row by row.
2. With each new row, the index must be updated too.
3. Primary keys and columns with `UNIQUE`. Foreign keys do not.
4. Usually not. The database decides by itself.
