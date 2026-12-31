---
title: Text, dates and conditions
reviewed: 2027-01-01
reviewEveryMonths: 12
---

The data are in the table, but you want them to look nicer: the month and not the exact moment, "cheap" and not a number. For this, SQL has functions.

## Think of a photo filter

The photo stays as it is. You only look at it through a filter. These functions change only the **answer**, never the table.

## Text

```sql
SELECT name,
       upper(name)            AS big,
       length(name)           AS letters,
       name || ' to go'       AS put_together,
       replace(name, 'latte', 'tea') AS replaced
FROM drinks
WHERE category = 'tea';
```

```text
    name    |    big     | letters |   put_together   | replaced
------------+------------+---------+------------------+-----------
 Green tea  | GREEN TEA  |       9 | Green tea to go  | Green tea
 Chai latte | CHAI LATTE |      10 | Chai latte to go | Chai tea
(2 rows)
```

| Function | What does it do? |
| --- | --- |
| `upper(x)`, `lower(x)` | Big or small letters |
| `length(x)` | Number of characters |
| `trim(x)` | Removes spaces at both ends |
| `a \|\| b` | Puts texts together |
| `split_part(x, '@', 2)` | Cuts at a sign and takes the 2nd part |

```sql
SELECT DISTINCT split_part(email, '@', 2) AS mail_provider FROM customers;
```

```text
 mail_provider
---------------
 mail.com
(1 row)
```

**Email addresses:** `Mina@Mail.com` and `mina@mail.com` are different texts for the database. Save them with `lower(trim(…))`, then you never have this problem.

## Dates: now and calculating

```sql
SELECT now(), current_date;
```

This gives you the moment and the day, today. You can calculate with them:

```sql
SELECT timestamptz '2027-01-31 10:00+00' + interval '1 day'   AS one_day_later,
       timestamptz '2027-01-31 10:00+00' + interval '1 month' AS one_month_later,
       date '2027-01-31' - date '2027-01-01'                  AS days_between;
```

```text
     one_day_later      |    one_month_later     | days_between
------------------------+------------------------+--------------
 2027-02-01 10:00:00+00 | 2027-02-28 10:00:00+00 |           30
(1 row)
```

An **`interval`** is a length of time, such as `'2 hours'` or `'7 days'`. Look at "one month later": there is no 31 February, so it becomes the 28th.

Very often you need "the last 7 days":

```sql
SELECT * FROM orders WHERE ordered_at > now() - interval '7 days';
```

## Parts of a date

```sql
SELECT id,
       extract(hour FROM ordered_at)     AS hour,
       to_char(ordered_at, 'DD.MM.YYYY') AS readable,
       to_char(ordered_at, 'FMDay')      AS weekday
FROM orders
WHERE id <= 3;
```

```text
 id | hour |  readable  | weekday
----+------+------------+---------
  1 |    8 | 04.01.2027 | Monday
  2 |    9 | 04.01.2027 | Monday
  3 |    8 | 05.01.2027 | Tuesday
(3 rows)
```

- **`extract`** takes out a part: `year`, `month`, `hour`.
- **`to_char`** makes a text in the form that you want. (`FM` removes filling spaces.)

## Rounding down a date: `date_trunc`

For statistics, you want to group by month or by hour:

```sql
SELECT date_trunc('month', joined_on)::date AS month, count(*) AS new_customers
FROM customers
GROUP BY month
ORDER BY month;
```

```text
   month    | new_customers
------------+---------------
 2026-11-01 |             2
 2026-12-01 |             2
 2027-01-01 |             1
(3 rows)
```

`date_trunc('month', …)` turns every day in November into 1 November. So they all land on the same pile.

## In which country is it midnight?

An order at 23:30 UTC on 4 January is already on **5 January** in Berlin. If your shop is in Berlin, tell the database:

```sql
SELECT (timestamptz '2027-01-04 23:30+00' AT TIME ZONE 'Europe/Berlin')::date AS berlin,
       (timestamptz '2027-01-04 23:30+00' AT TIME ZONE 'UTC')::date           AS utc;
```

```text
   berlin   |    utc
------------+------------
 2027-01-05 | 2027-01-04
(1 row)
```

This little detail is behind many daily reports that are "nearly right".

## If … then: `CASE`

```sql
SELECT name, price,
       CASE
         WHEN price < 2.50 THEN 'cheap'
         WHEN price < 3.50 THEN 'normal'
         ELSE 'expensive'
       END AS level
FROM drinks
ORDER BY price;
```

```text
     name      | price |   level
---------------+-------+-----------
 Espresso      |  2.00 | cheap
 Green tea     |  2.80 | normal
 Cappuccino    |  3.20 | normal
 Latte         |  3.50 | expensive
 Hot chocolate |  3.60 | expensive
 Chai latte    |  3.80 | expensive
(6 rows)
```

The database goes from top to bottom and takes the **first** one that is true. `ELSE` is for all the rest. Never forget the `END`.

You can also group by the result, or sort by it in an order of your own:

```sql
SELECT id, status FROM orders
ORDER BY CASE status WHEN 'open' THEN 1 WHEN 'paid' THEN 2 ELSE 3 END, id
LIMIT 3;
```

```text
 id | status
----+--------
  8 | open
  1 | paid
  2 | paid
(3 rows)
```

## In the database or in the app?

- **Counting, grouping, filtering** by date: in the database. It is much faster there.
- **How a date looks** for the guest: better in the app. It knows the language of the user.

## Common mistakes

- **Forgetting the time zone in daily reports.**
- **`CASE` without `ELSE`.** Then everything else becomes `NULL`.
- **The wrong order in `CASE`.** If `price < 3.50` is at the top, nobody ever gets to "cheap".

## Check yourself

1. Does `upper(name)` change the table?
2. How do you get all orders of the last 30 days?
3. What does `date_trunc('month', x)` do?
4. In `CASE`, two conditions are true. Which one counts?

## Answers

1. No, only the result.
2. `WHERE ordered_at > now() - interval '30 days'`.
3. It sets the date to the first day of its month.
4. The first one.
