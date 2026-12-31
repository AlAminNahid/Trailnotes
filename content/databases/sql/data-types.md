---
title: Data types
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Every column has a type. It decides what may go in, and what you can do with it. PostgreSQL has many types, but you need only about ten.

## Think of boxes in a tool shed

Screws are in one box and nails in another. If you find a banana in the box for screws, something went wrong. A type is the label on the box.

## The ten that you need

| Type | For what? | Example |
| --- | --- | --- |
| `integer` | Whole numbers up to about 2 billion | `42` |
| `bigint` | Very big whole numbers | `9000000000` |
| `numeric(10, 2)` | Exact decimal numbers, **money** | `3.50` |
| `double precision` | Measured values that are never exact | `21.4837` |
| `text` | Any text | `'Latte'` |
| `boolean` | Yes or no | `true` |
| `date` | A day | `'2027-01-04'` |
| `timestamptz` | A moment: day, time and zone | `'2027-01-04 08:15+01'` |
| `uuid` | A long random id | `'0198c…'` |
| `jsonb` | An object, as in JavaScript | `'{"size": "large"}'` |

## Money: always `numeric`

Computers calculate with `double precision` very fast, but not quite exactly:

```sql
SELECT 0.1::double precision + 0.2::double precision AS inexact,
       0.1::numeric + 0.2::numeric AS exact;
```

```text
       inexact       | exact
---------------------+-------
 0.30000000000000004 |   0.3
(1 row)
```

With a million payments, small errors become real money. So use `numeric`, or store whole cents as `integer`.

The two colons `::` mean "make this type from it". `'42'::integer` turns text into a number.

## Text: simply `text`

In many books, you find `varchar(255)`. In PostgreSQL, this has **no advantage**. `text` is just as fast.

If a text really must not be longer than 20 characters, write it as a rule. You will learn `CHECK` in the group *Database Design*.

## Time: `timestamptz`

There are two types for a moment:

- `timestamp`: "8:15". But in which country?
- `timestamptz`: a real moment that is the same everywhere in the world. The `tz` means *time zone*.

Nearly always take **`timestamptz`**. See what it does:

```sql
SET timezone = 'Europe/Berlin';
SELECT '2027-01-04 08:15+01'::timestamptz AS in_berlin;
SET timezone = 'Asia/Tokyo';
SELECT '2027-01-04 08:15+01'::timestamptz AS in_tokyo;
```

```text
SET
       in_berlin
------------------------
 2027-01-04 08:15:00+01
(1 row)

SET
        in_tokyo
------------------------
 2027-01-04 16:15:00+09
(1 row)
```

It is the same moment, shown on two different clocks. The database keeps it in world time (UTC) and shows it in your zone. So your own results can show another hour than this page.

For a birthday, take `date`. It has no time and therefore no zone.

## Text that looks like a number

A telephone number, a postcode and an article number belong in `text`:

```sql
SELECT '0301234'::integer AS as_number, '0301234'::text AS as_text;
```

```text
 as_number | as_text
-----------+---------
    301234 | 0301234
(1 row)
```

The zero at the front is gone! A good question is: **do I ever calculate with it?** If not, it is text.

## The database converts, but only if it is clear

```sql
SELECT '5'::integer + 3 AS works;
```

```text
 works
-------
     8
(1 row)
```

```sql
SELECT 'five'::integer + 3 AS does_not_work;
```

```text
ERROR:  invalid input syntax for type integer: "five"
LINE 1: SELECT 'five'::integer + 3 AS does_not_work;
               ^
```

## Common mistakes

- **Money as `double precision` or `real`.** Cents get lost.
- **`timestamp` without `tz`.** As soon as people in two countries use your app, the times are wrong.
- **Dates as text.** `'4.1.2027'` cannot be sorted or compared properly.
- **`integer` for telephone numbers.** The leading zero disappears.
- **"true" as text.** Take `boolean`.

## Check yourself

1. Which type do you take for a price, and why?
2. What does `timestamptz` do better than `timestamp`?
3. Which type fits a postcode?
4. What does `::` mean?

## Answers

1. `numeric`, because it calculates exactly.
2. It stands for one exact moment in the world, whatever the time zone.
3. `text`. You do not calculate with it, and it can begin with a zero.
4. "Turn this value into another type."
