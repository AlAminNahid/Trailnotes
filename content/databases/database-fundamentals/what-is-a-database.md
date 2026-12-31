---
title: 'What is a database?'
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Your app must remember things: users, orders, messages. A **database** is a program that stores data safely and finds it again quickly.

## Think of a coffee shop's order book

At **Bean & Cup**, every order goes into a book. The book has fixed columns: date, guest, drink, price. In the evening, the power fails. The order book is still there.

A database is such a book, with a very good assistant. You do not turn the pages yourself. You say "Show me all orders from Monday", and the assistant brings them.

## Why not simply use a file?

You could save everything in a file, such as `orders.json`. For ten orders this works. Then the problems begin:

| Problem | With a file | With a database |
| --- | --- | --- |
| Find one order out of a million | Read the whole file | Milliseconds |
| Two people save at the same moment | One change can get lost | Both are kept |
| The power fails while saving | The file can be broken | Either saved completely or not at all |
| Somebody writes "abc" as a price | The file accepts it | The database refuses it |
| Who may see what? | Everybody or nobody | Rights for each user |

So a database is much more than a place to put things. It **finds**, **checks**, **protects** and **shares** your data.

## Three words that people mix up

- **Data:** the facts themselves. "Mina ordered a latte."
- **Database:** the ordered collection of these facts.
- **Database system** (short: DBMS): the program that looks after it, such as **PostgreSQL**, **MySQL** or **MongoDB**.

In daily life, people say "database" for the last two. That is fine.

## The four things you do with data

Nearly every app does only four things with its data. The short word is **CRUD**:

| Letter | Meaning | In the coffee shop |
| --- | --- | --- |
| **C**reate | Add something new | A guest orders |
| **R**ead | Look something up | The barista looks at the list |
| **U**pdate | Change something | "Large and not small, please" |
| **D**elete | Remove something | The guest cancels |

Think of any app you use. You will find these four again and again.

## How do you talk to it?

You ask in a special language. For most databases it is **SQL**. It reads nearly like English:

```sql
SELECT name, price
FROM drinks
WHERE price < 3;
```

"Give me the name and price of all drinks under 3 euros." You say **what** you want. *How* it is found is the job of the database.

## What this roadmap teaches

1. **SQL with PostgreSQL:** asking and changing.
2. **Design:** which tables do I need?
3. **Fast and safe:** when many people use it at the same time.
4. **Your app:** databases from TypeScript.
5. **MongoDB and Redis:** two other kinds, and when they fit.

## Common mistakes

- **Storing important data only in a variable.** After a restart, it is gone.
- **Confusing the database with the app.** The database runs as its own program. If your app crashes, the data stays.
- **Thinking that a database is a backup.** If somebody deletes everything, it is deleted. You still need backups.

## Check yourself

1. Name two things that a database does better than a file.
2. What does CRUD mean?
3. What is the difference between data and a database system?
4. In SQL, do you describe *what* you want or *how* to find it?

## Answers

1. For example: it finds data quickly, and many people can write at the same time without losing anything.
2. Create, read, update, delete.
3. Data are the facts. The database system is the program that stores and finds them.
4. What you want. The database decides how.
