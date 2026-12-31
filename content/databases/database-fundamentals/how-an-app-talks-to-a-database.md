---
title: How an app talks to a database
reviewed: 2027-01-01
reviewEveryMonths: 12
---

The database is its own program, often on its own computer. How does your app get data out of it? This note shows the whole way.

## Think of a restaurant kitchen

Guests never go into the kitchen. They tell the waiter what they want. The waiter hands a note through the window, and the kitchen passes out a plate.

- The **guest** is the browser.
- The **waiter** is your backend.
- The **kitchen** is the database.
- The **note** is an SQL query.

## The way of one question

```text
 Browser            Backend                Database
    |                  |                       |
    |  GET /drinks     |                       |
    |----------------->|                       |
    |                  |  SELECT ... FROM ...  |
    |                  |---------------------->|
    |                  |                       |  looks it up
    |                  |      3 rows           |
    |                  |<----------------------|
    |   JSON           |                       |
    |<-----------------|                       |
```

1. The browser asks the backend.
2. The backend checks: is this person allowed to?
3. It sends an SQL query to the database.
4. The database answers with rows.
5. The backend makes JSON or HTML out of them.

## Client and server

The database is a **server**: it runs all the time and waits. Everything that asks it something is a **client**. There are several, and all of them can be connected at the same time:

- **Your app**, with a small library, the *driver*
- **`psql`**, a program in the terminal
- **A program with windows**, such as pgAdmin or DBeaver, in which you can see your tables

## The connection address

To connect, a client needs five details. Usually they are written in one line, the **connection string**:

```text
postgresql://mina:secret@localhost:5432/cafe
             |    |      |         |    |
             user password host    port name of the database
```

- **Host:** on which computer? `localhost` means "on this one".
- **Port:** at which door? PostgreSQL uses number `5432`.

This line contains the password. So it belongs in an **environment variable**, usually called `DATABASE_URL`. It never goes into the code or into Git.

## Why may the browser not ask directly?

Then the password would have to be in the browser. Everybody could open DevTools, read it and delete all your data.

There is a second reason. The backend knows the **rules**: "Mina may only see her own orders." If the browser wrote the SQL itself, it could simply ask for all of them.

(Some services, such as Supabase, let the browser ask directly. Then the rules must be written *inside* the database. You will meet this under *Users and permissions*.)

## One server, many databases

One running PostgreSQL can hold several databases, for example `cafe` for real work and `cafe_test` for trying things out. In each database, there are your tables:

```text
PostgreSQL server
├── cafe
│   ├── customers
│   ├── drinks
│   └── orders
└── cafe_test
    └── ...
```

## Common mistakes

- **The password in the code.** It ends up in Git, and somebody finds it.
- **Practising on the real database.** Always have a second one for trials.
- **"Connection refused".** Nearly always the database is not running, or the port is wrong.

## Check yourself

1. Who may talk to the database: the browser or the backend?
2. What is in a connection string?
3. What does `localhost` mean?
4. Can your app and `psql` be connected at the same time?

## Answers

1. The backend. In the browser, everybody could read the password.
2. User, password, host, port and the name of the database.
3. "On this computer."
4. Yes. A database server serves many clients at once.
