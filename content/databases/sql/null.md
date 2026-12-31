---
title: 'NULL: the missing value'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Tom did not say in which city he lives. What is in this field? Not an empty text, and not a zero, but **`NULL`**: "I do not know." `NULL` behaves differently from what you expect, and this causes many mistakes.

## Think of a sealed envelope

There are two sealed envelopes on the table. Is the same thing in both? You can only say: "I don't know." `NULL` is such an envelope.

## `NULL` is not equal to anything

```sql
SELECT name FROM customers WHERE city = NULL;
```

```text
 name
------
(0 rows)
```

Nothing! And yet Tom has no city. The question "Is unknown equal to unknown?" has the answer "unknown". And `WHERE` takes only rows for which the answer is **true**.

The right way is `IS NULL`:

```sql
SELECT name FROM customers WHERE city IS NULL;
```

```text
 name
------
 Tom
(1 row)
```

And the opposite is `IS NOT NULL`.

## The trap with `<>`

"Show me everybody who does **not** live in Berlin":

```sql
SELECT name, city FROM customers WHERE city <> 'Berlin';
```

```text
 name |  city
------+---------
 Ali  | Hamburg
 Lena | Hamburg
(2 rows)
```

Tom is missing. "Is unknown different from Berlin?" The database does not know. If you want him too, say so:

```sql
SELECT name, city FROM customers WHERE city IS DISTINCT FROM 'Berlin';
```

```text
 name |  city
------+---------
 Ali  | Hamburg
 Tom  |
 Lena | Hamburg
(3 rows)
```

**`IS DISTINCT FROM`** means "is different, and nothing counts as a value of its own". You can also write `city <> 'Berlin' OR city IS NULL`.

## Calculating with `NULL`

```sql
SELECT 5 + NULL AS sum, 'Hello ' || NULL AS greeting;
```

```text
 sum | greeting
-----+----------
     |
(1 row)
```

Both are empty. Something plus unknown is unknown. (`||` puts texts together.)

## Show a replacement: `COALESCE`

```sql
SELECT name, COALESCE(city, 'unknown') AS city FROM customers ORDER BY id;
```

```text
 name |  city
------+---------
 Mina | Berlin
 Ali  | Hamburg
 Sara | Berlin
 Tom  | unknown
 Lena | Hamburg
(5 rows)
```

`COALESCE` takes the **first value that is not `NULL`**. In JavaScript, this is `city ?? "unknown"`.

## Counting

```sql
SELECT count(*) AS customers, count(city) AS with_a_city FROM customers;
```

```text
 customers | with_a_city
-----------+-------------
         5 |           4
(1 row)
```

- `count(*)` counts **rows**.
- `count(city)` counts only rows in which `city` has a value.

`sum` and `avg` also leave out empty values.

## The trap with `NOT IN`

"Which customers have never ordered?"

```sql
SELECT name FROM customers
WHERE id NOT IN (SELECT customer_id FROM orders);
```

```text
 name
------
(0 rows)
```

Nobody? But Lena never ordered anything! The reason: one order has no customer (`NULL`). "Is 5 not in the list 1, 2, 3, unknown?" The answer is unknown.

`NOT EXISTS` does not have this problem. You will learn it in *Questions inside questions*:

```sql
SELECT name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);
```

```text
 name
------
 Lena
(1 row)
```

## Empty text is not `NULL`

`''` is a text with no letters. `NULL` means that there is no text at all. If your form sends an empty field, decide on **one** of the two. Otherwise you must always ask for both later.

## When do you allow `NULL`?

Ask for each column: "Can it be that we do not know this?"

- The city of a customer: yes, allow it.
- The price of a drink: no. `NOT NULL`.

The more `NOT NULL` you have, the fewer traps there are.

## Common mistakes

- **`= NULL`.** It is always `IS NULL`.
- **Forgetting the empty ones with `<>`.**
- **`NOT IN` with a list that can contain `NULL`.** Take `NOT EXISTS`.
- **0 or -1 for "unknown".** Then your average is wrong.

## Check yourself

1. Why does `WHERE city = NULL` find nothing?
2. What is `10 * NULL`?
3. What does `COALESCE(phone, 'no number')` do?
4. What is the difference between `count(*)` and `count(city)`?

## Answers

1. A comparison with `NULL` is never true, but always unknown.
2. `NULL`.
3. It shows the phone number, or "no number" if there is none.
4. `count(*)` counts all rows, `count(city)` only those with a city.
