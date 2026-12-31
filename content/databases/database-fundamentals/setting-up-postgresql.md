---
title: Setting up PostgreSQL
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You learn SQL by typing it. In this note, you get your own PostgreSQL. Choose **one** of the four ways.

## Think of a practice kitchen

A cook does not practise in the restaurant while guests are waiting. You get a kitchen of your own, where you may break everything.

## Way 1: in the browser, without installing

Open [pglite.dev/repl](https://pglite.dev/repl). It is a real PostgreSQL that runs inside the page. For the SQL part of this roadmap, it is enough.

What you create there can be lost when you close the page. So keep your SQL in a text file.

## Way 2: an installer

- **Windows:** the installer from [postgresql.org/download](https://www.postgresql.org/download/). Remember the password that you choose.
- **Mac:** [Postgres.app](https://postgresapp.com). Move it to Applications, open it, click "Initialize".
- **Linux:** the package of your system, for example `sudo apt install postgresql`.

## Way 3: with Docker

Docker runs programs in closed boxes. If you already have it, one command is enough:

```bash
docker run --name cafe-db -e POSTGRES_PASSWORD=secret -p 5432:5432 -d postgres:19
```

This opens the terminal of the database:

```bash
docker exec -it cafe-db psql -U postgres
```

Later you start it again with `docker start cafe-db`.

## Way 4: in the cloud

Services such as **Neon** and **Supabase** give you a small database for free. You get a connection string and need nothing on your computer. This is also what you will use later for a real website.

## `psql`: the terminal of PostgreSQL

`psql` comes with ways 2 and 3. Create your own database and go into it:

```text
postgres=# CREATE DATABASE cafe;
CREATE DATABASE
postgres=# \c cafe
You are now connected to database "cafe" as user "postgres".
cafe=#
```

The text before the `#` shows in which database you are. Look at it often.

**Commands with a backslash** belong to `psql` itself and are not SQL:

| Command | What does it do? |
| --- | --- |
| `\l` | Shows all databases |
| `\c cafe` | Goes into the database `cafe` |
| `\dt` | Shows all tables |
| `\d drinks` | Shows how the table `drinks` is built |
| `\i cafe.sql` | Runs a file |
| `\x` | Shows wide rows one below the other |
| `\q` | Quits |

## Your first question

```sql
SELECT 'Hello, Bean & Cup!' AS greeting, 2 + 3 AS sum;
```

```text
      greeting      | sum
--------------------+-----
 Hello, Bean & Cup! |   5
(1 row)
```

- **`SELECT`** means "Give me".
- **`AS`** gives the column a name.
- Text stands in **single** quotation marks.
- At the end, there is a **semicolon**.

## Do you see `cafe-#`?

If you forget the semicolon, `psql` waits for more. The sign changes from `=#` to `-#`:

```text
cafe=# SELECT 1
cafe-#
```

Nothing is broken. Type `;` and press Enter. With Ctrl+C, you throw the line away.

## If you prefer windows and buttons

**pgAdmin** comes with the Windows installer. **DBeaver** and the PostgreSQL extension for VS Code are good too. You will see your tables like a spreadsheet. The SQL is the same.

## Common mistakes

- **Forgetting the semicolon.** The most frequent one of all.
- **Double quotation marks for text.** `"Latte"` means a *column* called Latte. Text is `'Latte'`.
- **Working in the database `postgres`.** Create your own with `CREATE DATABASE cafe;`.
- **"Connection refused".** The server is not running. Start it first.

## Check yourself

1. How do you show all tables in `psql`?
2. What does it mean when you see `cafe-#`?
3. What is the difference between `'Latte'` and `"Latte"`?
4. What does `AS` do?

## Answers

1. With `\dt`.
2. The command is not finished yet. Usually the semicolon is missing.
3. `'Latte'` is text. `"Latte"` is the name of a column or table.
4. It gives a column in the result a name.
