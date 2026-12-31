---
title: 'Project: library questions'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

This time you get no finished tables. You build a small library from nothing and then answer ten questions about it.

## What you practise

Everything in this group: creating tables, foreign keys, data, joins, dates and `NULL`.

## The task

The library has **members**, **books** and **loans**.

- A book has a title, an author and a year. It exists only once.
- A member has a name and the day on which they joined.
- A loan says: who has which book, since when, until when they must bring it back, and when they **really** brought it back.

## Plan first

Draw the three tables on paper before you read on.

**How do you see that a book is still lent out?** You do not need an extra column "is lent out". If `returned_on` is empty, it is not back yet. This is a good use of `NULL`: "It has not happened yet."

## Build it step by step

1. Create the three tables. Think about each `NOT NULL`.
2. Add the data below.
3. Answer the questions. Test each one, and check it by hand.

## The tables and data

Try the tables yourself first. Then compare:

```sql
CREATE TABLE members (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name      text NOT NULL,
  joined_on date NOT NULL
);

CREATE TABLE books (
  id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title  text NOT NULL,
  author text NOT NULL,
  year   integer NOT NULL
);

CREATE TABLE loans (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  book_id     integer NOT NULL REFERENCES books (id),
  member_id   integer NOT NULL REFERENCES members (id),
  loaned_on   date NOT NULL,
  due_on      date NOT NULL,
  returned_on date
);

INSERT INTO members (name, joined_on) VALUES
  ('Nora', '2025-03-01'), ('Ben', '2025-09-15'), ('Ida', '2026-06-20'), ('Paul', '2026-12-01');

INSERT INTO books (title, author, year) VALUES
  ('Emma', 'Jane Austen', 1815),
  ('Persuasion', 'Jane Austen', 1817),
  ('Dracula', 'Bram Stoker', 1897),
  ('Frankenstein', 'Mary Shelley', 1818),
  ('Middlemarch', 'George Eliot', 1871);

INSERT INTO loans (book_id, member_id, loaned_on, due_on, returned_on) VALUES
  (1, 1, '2026-10-01', '2026-10-15', '2026-10-12'),
  (3, 1, '2026-10-20', '2026-11-03', '2026-11-10'),
  (1, 2, '2026-11-01', '2026-11-15', '2026-11-15'),
  (4, 3, '2026-12-01', '2026-12-15', NULL),
  (3, 2, '2026-12-20', '2027-01-03', NULL),
  (1, 3, '2026-12-28', '2027-01-11', NULL);
```

## The questions

For all questions, "today" is **5 January 2027**. Write `date '2027-01-05'`, so that your result fits. In a real app, it would be `current_date`.

1. Which books by Jane Austen are there, the oldest first?
2. Which books are lent out right now, and who has them?
3. Which books are available?
4. Who is late, and by how many days?
5. How often was each book lent? Also those with 0.
6. Which member has never borrowed anything?
7. How many days does a loan take on average, if the book is already back?
8. Who brought a book back too late?
9. What is the last loan of each book?
10. "Every member may have at most 2 books." Who has reached this?

## Hints

- **Question 3:** `NOT EXISTS` with a loan that is not back yet.
- **Question 4:** a date minus a date gives the number of days.
- **Question 8:** `returned_on > due_on`. The empty ones drop out by themselves.
- **Question 9:** a window function, or `DISTINCT ON`.

## One solution

**1.**

```sql
SELECT title, year FROM books WHERE author = 'Jane Austen' ORDER BY year;
```

```text
   title    | year
------------+------
 Emma       | 1815
 Persuasion | 1817
(2 rows)
```

**2.**

```sql
SELECT b.title, m.name, l.due_on
FROM loans l
JOIN books b   ON b.id = l.book_id
JOIN members m ON m.id = l.member_id
WHERE l.returned_on IS NULL
ORDER BY l.due_on;
```

```text
    title     | name |   due_on
--------------+------+------------
 Frankenstein | Ida  | 2026-12-15
 Dracula      | Ben  | 2027-01-03
 Emma         | Ida  | 2027-01-11
(3 rows)
```

**3.**

```sql
SELECT title FROM books b
WHERE NOT EXISTS (
  SELECT 1 FROM loans l WHERE l.book_id = b.id AND l.returned_on IS NULL
)
ORDER BY title;
```

```text
    title
-------------
 Middlemarch
 Persuasion
(2 rows)
```

**4.**

```sql
SELECT m.name, b.title, date '2027-01-05' - l.due_on AS days_late
FROM loans l
JOIN books b   ON b.id = l.book_id
JOIN members m ON m.id = l.member_id
WHERE l.returned_on IS NULL AND l.due_on < date '2027-01-05'
ORDER BY days_late DESC;
```

```text
 name |    title     | days_late
------+--------------+-----------
 Ida  | Frankenstein |        21
 Ben  | Dracula      |         2
(2 rows)
```

**5.**

```sql
SELECT b.title, count(l.id) AS loans
FROM books b
LEFT JOIN loans l ON l.book_id = b.id
GROUP BY b.id, b.title
ORDER BY loans DESC, b.title;
```

```text
    title     | loans
--------------+-------
 Emma         |     3
 Dracula      |     2
 Frankenstein |     1
 Middlemarch  |     0
 Persuasion   |     0
(5 rows)
```

**6.**

```sql
SELECT name FROM members m
WHERE NOT EXISTS (SELECT 1 FROM loans l WHERE l.member_id = m.id);
```

```text
 name
------
 Paul
(1 row)
```

**7.**

```sql
SELECT round(avg(returned_on - loaned_on), 1) AS average_days
FROM loans
WHERE returned_on IS NOT NULL;
```

```text
 average_days
--------------
         15.3
(1 row)
```

**8.**

```sql
SELECT m.name, b.title, l.returned_on - l.due_on AS days_late
FROM loans l
JOIN books b   ON b.id = l.book_id
JOIN members m ON m.id = l.member_id
WHERE l.returned_on > l.due_on;
```

```text
 name |  title  | days_late
------+---------+-----------
 Nora | Dracula |         7
(1 row)
```

**9.** `DISTINCT ON` is a special feature of PostgreSQL. It keeps the first row for each value, and "first" is decided by `ORDER BY`:

```sql
SELECT DISTINCT ON (b.id) b.title, m.name, l.loaned_on
FROM books b
JOIN loans l   ON l.book_id = b.id
JOIN members m ON m.id = l.member_id
ORDER BY b.id, l.loaned_on DESC;
```

```text
    title     | name | loaned_on
--------------+------+------------
 Emma         | Ida  | 2026-12-28
 Dracula      | Ben  | 2026-12-20
 Frankenstein | Ida  | 2026-12-01
(3 rows)
```

**10.**

```sql
SELECT m.name, count(*) AS books
FROM loans l
JOIN members m ON m.id = l.member_id
WHERE l.returned_on IS NULL
GROUP BY m.id, m.name
HAVING count(*) >= 2;
```

```text
 name | books
------+-------
 Ida  |     2
(1 row)
```

## Look at it again

**Can a book be lent out twice at the same time?** At the moment, yes! Nothing in the database forbids it. Try it:

```sql
INSERT INTO loans (book_id, member_id, loaned_on, due_on)
VALUES (1, 4, '2027-01-05', '2027-01-19');
```

It works, although Ida still has the book. Your app could check it. But the database can do it better, with one rule. First take the wrong loan out again:

```sql
DELETE FROM loans WHERE member_id = 4;
CREATE UNIQUE INDEX one_open_loan_per_book ON loans (book_id) WHERE returned_on IS NULL;
```

This means: among the loans that are **not back**, each book may appear only once. Try it again:

```sql
INSERT INTO loans (book_id, member_id, loaned_on, due_on)
VALUES (1, 4, '2027-01-05', '2027-01-19');
```

```text
ERROR:  duplicate key value violates unique constraint "one_open_loan_per_book"
DETAIL:  Key (book_id)=(1) already exists.
```

In the next group, you will learn more such rules.

## Checklist

- [ ] All ten questions are answered.
- [ ] Middlemarch and Persuasion appear with 0 loans.
- [ ] Paul is the only one who never borrowed anything.
- [ ] A book cannot be lent out twice at the same time.

## Make it better

- Give the library several **copies** of the same book. Which table is missing?
- Add reservations: who gets the book next?
- Add a fee: 0.50 euros for each day too late.
