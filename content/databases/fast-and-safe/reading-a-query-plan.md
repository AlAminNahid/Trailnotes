---
title: Reading a query plan
reviewed: 2027-01-01
reviewEveryMonths: 12
---

A page is slow. Do you guess? No, you ask the database: "How did you do that?" The answer is the **query plan**. At first it looks wild, but you need only a few words of it.

## Think of a navigation system

It knows many ways to your goal, estimates each one, and takes the one that seems fastest. If its map is old, it chooses badly. The plan is the route, and `ANALYZE` updates the map.

## `EXPLAIN` and `EXPLAIN ANALYZE`

| Command | What does it do? |
| --- | --- |
| `EXPLAIN …` | Shows the plan. Does **not** run the query |
| `EXPLAIN ANALYZE …` | **Runs** it and measures |

Be careful: `EXPLAIN ANALYZE DELETE …` really deletes! Put it between `BEGIN;` and `ROLLBACK;`.

## The first plan

```sql
CREATE TABLE customers AS
SELECT n AS id, 'Guest ' || n AS name, CASE WHEN n % 10 = 0 THEN 'Berlin' ELSE 'Hamburg' END AS city
FROM generate_series(1, 20000) AS n;
CREATE TABLE sales AS
SELECT n AS id, n % 20000 + 1 AS customer_id, (n % 500 + 100) / 100.0 AS amount
FROM generate_series(1, 400000) AS n;
ALTER TABLE customers ADD PRIMARY KEY (id);
ANALYZE customers, sales;
SET max_parallel_workers_per_gather = 0;

EXPLAIN SELECT * FROM customers WHERE city = 'Berlin';
```

```text
SELECT 20000
SELECT 400000
ALTER TABLE
ANALYZE
SET
                          QUERY PLAN
---------------------------------------------------------------
 Seq Scan on customers  (cost=0.00..378.00 rows=2000 width=22)
   Filter: (city = 'Berlin'::text)
(2 rows)
```

(The line with `max_parallel_workers_per_gather` switches off the helpers for this session, so that the plans are shorter. You need it only for learning.)

- **`Seq Scan on customers`**: it reads the whole table.
- **`cost=0.00..`**: an estimated effort, in units without a name. It is good only for comparing.
- **`rows`**: how many rows it **expects**.
- **`Filter`**: what it checks for each row.

## Reading from the inside out

A bigger plan is a tree. **The lines that are indented furthest happen first**, and each one hands its rows upwards:

```sql
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF)
SELECT c.name, s.amount
FROM customers c
JOIN sales s ON s.customer_id = c.id
WHERE c.id = 42;
```

```text
                                            QUERY PLAN
---------------------------------------------------------------------------------------------------
 Nested Loop (actual time=0.033..9.602 rows=20.00 loops=1)
   ->  Index Scan using customers_pkey on customers c (actual time=0.008..0.009 rows=1.00 loops=1)
         Index Cond: (id = 42)
         Index Searches: 1
   ->  Seq Scan on sales s (actual time=0.024..9.590 rows=20.00 loops=1)
         Filter: (customer_id = 42)
         Rows Removed by Filter: 399980
 Planning Time: 0.125 ms
 Execution Time: 9.611 ms
(9 rows)
```

So you read: get customer 42 through the index (very fast). Read all the sales. Join both.

Where was the time lost? For each line, there is `actual time=start..end`. Go from top to bottom and look for the line where the time **jumps**. Here it is the `Seq Scan` on `sales`. An index on the foreign key is missing.

## Repair and compare

```sql
CREATE INDEX sales_customer ON sales (customer_id);
ANALYZE sales;
EXPLAIN (ANALYZE, BUFFERS OFF, COSTS OFF)
SELECT c.name, s.amount
FROM customers c
JOIN sales s ON s.customer_id = c.id
WHERE c.id = 42;
```

```text
CREATE INDEX
ANALYZE
                                            QUERY PLAN
---------------------------------------------------------------------------------------------------
 Nested Loop (actual time=0.020..0.030 rows=20.00 loops=1)
   ->  Index Scan using customers_pkey on customers c (actual time=0.003..0.004 rows=1.00 loops=1)
         Index Cond: (id = 42)
         Index Searches: 1
   ->  Bitmap Heap Scan on sales s (actual time=0.015..0.024 rows=20.00 loops=1)
         Recheck Cond: (customer_id = 42)
         Heap Blocks: exact=20
         ->  Bitmap Index Scan on sales_customer (actual time=0.011..0.011 rows=20.00 loops=1)
               Index Cond: (customer_id = 42)
               Index Searches: 1
 Planning Time: 0.050 ms
 Execution Time: 0.040 ms
(12 rows)
```

Compare the `Execution Time`. This is the whole art: **measure, change one thing, measure again.**

## The words that you will meet

| Word | Meaning |
| --- | --- |
| `Seq Scan` | Reads the whole table |
| `Index Scan` | Finds rows through the index |
| `Index Only Scan` | Needs only the index |
| `Bitmap Heap Scan` | Collects many hits in the index first, then fetches them |
| `Nested Loop` | For each row on the left, search on the right. Good for few rows |
| `Hash Join` | Builds a lookup table in memory. Good for many rows |
| `Sort` | Sorts. If it says `Disk`, the memory was not enough |

A `Seq Scan` is **not always bad**. If you need nearly all the rows, or if the table is small, it is the best way.

## Three warning signs

1. **`Rows Removed by Filter` is huge.** A lot was read and thrown away. An index is probably missing.
2. **Expected and real rows are far apart**, such as `rows=5` and `actual rows=80000`. The map is old. Run `ANALYZE`.
3. **`loops=20000`.** The step ran 20 000 times. The time shown is for **one** loop, so multiply it.

## A little help

At [explain.dalibo.com](https://explain.dalibo.com), you can paste a plan and see it as a picture. Do not paste any secret data there.

`BUFFERS` shows how many pages were read. Since version 18, it is switched on with `ANALYZE`. I have switched it off here with `BUFFERS OFF`, so that the plan is shorter.

## Common mistakes

- **Looking only at the cost and not at the real time.**
- **Measuring once.** The second time is often faster, because the data are already in memory. Run it three times.
- **Changing three things at once.** Then you do not know what helped.
- **Testing on an empty database.** The plan is different with real amounts.

## Check yourself

1. What is the difference between `EXPLAIN` and `EXPLAIN ANALYZE`?
2. In which direction do you read a plan?
3. Is a `Seq Scan` always bad?
4. The plan expected 10 rows, and there were 100 000. What do you do?

## Answers

1. `EXPLAIN` only shows the plan. `EXPLAIN ANALYZE` really runs the query and measures.
2. From the inside out: what is indented furthest happens first.
3. No. With small tables, or if you need nearly everything, it is the best way.
4. Update the statistics with `ANALYZE`, and look at the plan again.
