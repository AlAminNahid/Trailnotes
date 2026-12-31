---
title: Choosing the right index
reviewed: 2027-01-01
reviewEveryMonths: 12
---

An index helps only if it fits the question. This note shows you the kinds that you really need, and why an index is sometimes ignored.

## Think of a telephone book

It is sorted by **surname, then first name**. Can you find "Berg, Mina" quickly? Yes. All the Bergs? Yes. Everybody called *Mina*? No! For that, you would have to read the whole book.

## The practice table

```sql
CREATE TABLE sales AS
SELECT n AS id,
       (n * 7919::bigint) % 50000 + 1                AS customer_id,
       timestamptz '2025-01-01 00:00+00' + n * interval '1 minute' AS sold_at,
       CASE WHEN n % 200 = 0 THEN 'open' ELSE 'paid' END AS status,
       'Guest' || n % 50000 || '@Mail.com'           AS email
FROM generate_series(1, 500000) AS n;
ANALYZE sales;
SET max_parallel_workers_per_gather = 0;
```

## An index over two columns

"The last 5 purchases of customer 1234":

```sql
CREATE INDEX sales_customer_time ON sales (customer_id, sold_at);

EXPLAIN (COSTS OFF)
SELECT * FROM sales WHERE customer_id = 1234 ORDER BY sold_at DESC LIMIT 5;
```

```text
CREATE INDEX
                          QUERY PLAN
--------------------------------------------------------------
 Limit
   ->  Index Scan Backward using sales_customer_time on sales
         Index Cond: (customer_id = 1234)
(3 rows)
```

(`EXPLAIN` without `ANALYZE` shows only the plan and does not run the query.)

The index goes directly to the customer. There, the purchases are already sorted by time. It takes the last five, and it is finished. Nothing has to be sorted.

**The order of the columns decides.** As in the telephone book:

| Question | Does `(customer_id, sold_at)` help? |
| --- | --- |
| `customer_id = 5` | Yes |
| `customer_id = 5 AND sold_at > …` | Yes, very well |
| only `sold_at > …` | Hardly |

A rule of thumb: **first the columns with `=`, then the one with `>`, `<` or `ORDER BY`.**

So you do not need an additional index on `customer_id` alone. The big one can do that too.

## An index for only some rows

In the kitchen, only **open** orders are interesting. That is half a percent. A **partial index** contains only these:

```sql
CREATE INDEX sales_all_status ON sales (status);
CREATE INDEX sales_open ON sales (sold_at) WHERE status = 'open';

SELECT pg_size_pretty(pg_relation_size('sales_all_status')) AS all_rows,
       pg_size_pretty(pg_relation_size('sales_open'))       AS only_open;
```

```text
CREATE INDEX
CREATE INDEX
 all_rows | only_open
----------+-----------
 3408 kB  | 72 kB
(1 row)
```

It is tiny and fast. It is used if your query contains the same condition `status = 'open'`.

## An index on something calculated

You search by email, without looking at big and small letters:

```sql
CREATE INDEX sales_email ON sales (email);
EXPLAIN (COSTS OFF) SELECT * FROM sales WHERE lower(email) = 'guest77@mail.com';
```

```text
CREATE INDEX
                     QUERY PLAN
-----------------------------------------------------
 Seq Scan on sales
   Filter: (lower(email) = 'guest77@mail.com'::text)
(2 rows)
```

The index is ignored! It contains `Guest77@Mail.com`, but you ask for `lower(…)`. For the database, this is something completely different. The solution is to index exactly what you ask for:

```sql
CREATE INDEX sales_email_lower ON sales (lower(email));
ANALYZE sales;
EXPLAIN (COSTS OFF) SELECT * FROM sales WHERE lower(email) = 'guest77@mail.com';
```

```text
CREATE INDEX
ANALYZE
                          QUERY PLAN
---------------------------------------------------------------
 Bitmap Heap Scan on sales
   Recheck Cond: (lower(email) = 'guest77@mail.com'::text)
   ->  Bitmap Index Scan on sales_email_lower
         Index Cond: (lower(email) = 'guest77@mail.com'::text)
(4 rows)
```

The same happens with dates: `WHERE sold_at::date = '2025-03-01'` does not use an index on `sold_at`. Write `sold_at >= '2025-03-01' AND sold_at < '2025-03-02'`.

## Everything is already in the index

If all the columns that you ask for are in the index, the database does not have to look into the table at all:

```sql
VACUUM sales;
EXPLAIN (COSTS OFF)
SELECT customer_id, sold_at FROM sales WHERE customer_id = 1234;
```

```text
VACUUM
                     QUERY PLAN
----------------------------------------------------
 Index Only Scan using sales_customer_time on sales
   Index Cond: (customer_id = 1234)
(2 rows)
```

**`Index Only Scan`** is the fastest way. That is one more reason not to write `SELECT *`.

## Other kinds of index

| Kind | For what? |
| --- | --- |
| **B-tree** | The normal one. In 95 % of all cases |
| **GIN** | Search in `jsonb`, in lists, full-text search |
| **GiST** | Places on a map, periods |
| **BRIN** | Huge tables that are sorted by time. Tiny |
| **HNSW** (extension `pgvector`) | Search by meaning, for AI |

## Why does the database ignore my index?

1. **The table is small.** Reading it all is faster.
2. **Too many rows fit.** If 99 % are `paid`, an index on `status = 'paid'` does not help. You would not look up every page of a book in its index either.
3. **A function is around the column.** See above.
4. **The statistics are old.** Run `ANALYZE`.

## On a real website

A normal `CREATE INDEX` stops all **writing** to the table until it is finished. With a big table, that can take minutes. This version does not block:

```sql
CREATE INDEX CONCURRENTLY sales_time ON sales (sold_at);
```

It takes longer, but your guests notice nothing.

## Common mistakes

- **The wrong order in an index with two columns.**
- **Five indexes that all begin with `customer_id`.** Often one is enough.
- **A function in `WHERE`, but a normal index.**

## Check yourself

1. The index is `(city, name)`. Does it help with `WHERE name = 'Mina'`?
2. What is a partial index?
3. Why does an index on `email` not help with `lower(email) = …`?
4. What is an `Index Only Scan`?

## Answers

1. Hardly, because it is sorted by city first.
2. An index that contains only certain rows, for example only the open orders.
3. The index contains the original value, but you search for a calculated one. You need an index on `lower(email)`.
4. All the columns that were asked for are in the index. The table is not needed.
