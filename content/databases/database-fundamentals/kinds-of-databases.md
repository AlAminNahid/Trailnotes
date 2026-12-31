---
title: Kinds of databases
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Tables are not the only way to store data. There are several kinds of databases, and each is good at something else. You need only two groups for a start: **SQL** and **NoSQL**.

## Think of a kitchen

There is a fridge, a spice rack and a drawer. All of them store things. But nobody puts the milk into the spice rack. You choose the place by what you want to store, and how you take it out again.

## SQL: relational databases

They store data in tables with fixed columns and connect the tables. You ask with SQL.

- **PostgreSQL:** free, very complete, and our choice in this roadmap.
- **MySQL** and **MariaDB:** free, and used by a great number of websites.
- **SQLite:** a whole database in one single file. It is in every phone.
- **SQL Server** and **Oracle:** common in big companies.

SQL is nearly the same everywhere. If you learn one, you can work with the others after a few days.

## NoSQL: everything else

"NoSQL" is a collective name for databases that are not built around tables. The most important kinds:

| Kind | How does it store? | Example | Good for |
| --- | --- | --- | --- |
| **Document** | Whole objects, like JSON | MongoDB | Things that look very different from each other |
| **Key and value** | A name and a value | Redis | Very fast, short-lived data |
| **Wide-column** | Huge tables on many servers | Cassandra | Enormous amounts of new data |
| **Graph** | Points and lines | Neo4j | "Friends of friends" |
| **Vector** | Lists of numbers for the *meaning* | pgvector, Qdrant | Search by meaning, for AI |

You will learn the first two in this roadmap.

## The same order in two ways

In a relational database, an order lies in several tables:

```text
orders                    order_items
 id | customer_id          order_id | drink    | quantity
----+-------------        ----------+----------+----------
  7 |           1                 7 | Latte    |        2
                                  7 | Espresso |        1
```

In a document database, it is one object:

```json
{
  "_id": 7,
  "customer": "Mina",
  "items": [
    { "drink": "Latte", "quantity": 2 },
    { "drink": "Espresso", "quantity": 1 }
  ]
}
```

The document is easy to read **as a whole**. The tables are better if you ask **many different questions**, such as "How many lattes did we sell in total?"

## Which one do I take?

**If you are not sure, take PostgreSQL.** This is honest advice from many experienced teams:

- Most data *have* relationships: customers, orders, invoices.
- It keeps money and stock exact.
- It can store JSON too, if some data look different each time.

Add another kind when you can name the problem that it solves. "Everybody uses it" is not a problem.

More about this decision is in *Choosing a database* in the System Design roadmap.

## Three wrong ideas

- **"NoSQL is faster."** It depends on the question. PostgreSQL finds one row among millions in less than a millisecond.
- **"NoSQL has no rules."** You always need a structure. If the database does not check it, your code must.
- **"SQL is old."** It is about 50 years old, and it is still one of the most used languages in the world.

## Common mistakes

- **Choosing the database of a famous company.** You do not have their billion users.
- **Using five databases from the first day.** Each one must be looked after, updated and backed up.

## Check yourself

1. How does a relational database store data?
2. Name two kinds of NoSQL databases and what they are good for.
3. You build a shop with customers, orders and invoices. What do you take?
4. Is NoSQL always faster?

## Answers

1. In tables with fixed columns, which are connected with each other.
2. For example: document databases for objects that differ a lot, and key and value databases for fast, short-lived data.
3. A relational database such as PostgreSQL. The data are connected, and money must be exact.
4. No. It depends on what you ask.
