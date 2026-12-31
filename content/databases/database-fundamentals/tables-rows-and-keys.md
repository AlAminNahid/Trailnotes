---
title: Tables, rows and keys
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Most databases store data in **tables**. If you have ever seen a spreadsheet, you know half of it already.

## Think of a class register

A teacher has a list with columns: number, name, birthday. Each child is one line. Every child has their own number, because two children can both be called Ali.

## The parts of a table

This is the table `drinks`:

```text
 id |    name    | category | price
----+------------+----------+-------
  1 | Espresso   | coffee   |  2.00
  2 | Latte      | coffee   |  3.50
  3 | Green tea  | tea      |  2.80
```

- **Table:** a collection of things of **one kind**. Here: drinks.
- **Column:** one property that each drink has. Here: `name`.
- **Row:** one single thing. Here: the latte.
- **Value:** what is in one cell. Here: `3.50`.

A spreadsheet lets you write anything anywhere. A table is strict: every column has a **type**. The column `price` accepts only numbers. This strictness protects you.

## The primary key: which one exactly?

How do you say which drink you mean? The name is not safe, because it can change or appear twice. So each row gets an **id**. This column is called the **primary key**. It has two rules:

1. It is **different** in every row.
2. It is **never empty**.

And one good habit: it **never changes**. Your passport number stays the same, even if you marry and change your name.

## Why several tables?

You want to save orders. The first idea is one big table:

```text
 order | customer | email         | drink    | price
-------+----------+---------------+----------+-------
     1 | Mina     | mina@mail.com | Latte    |  3.50
     2 | Mina     | mina@mail.com | Espresso |  2.00
     3 | Ali      | ali@mail.com  | Latte    |  3.50
```

Mina's address is there twice. If she gets a new one, you must change it in every row. If you forget one, your data contradict each other.

The solution: **each fact in one place only.**

```text
customers                          orders
 id | name | email                  id | customer_id | drink
----+------+---------------        ----+-------------+----------
  1 | Mina | mina@mail.com          1 |           1 | Latte
  2 | Ali  | ali@mail.com           2 |           1 | Espresso
                                    3 |           2 | Latte
```

The order does not repeat the address. It only says: "I belong to customer 1."

## The foreign key: a pointer to another table

The column `customer_id` is a **foreign key**. It holds the primary key of a row in *another* table.

The database guards this pointer. If you write an order for customer 99, and there is no customer 99, it refuses.

Such connections are called **relationships**. That is why these databases are called **relational databases**.

## Common mistakes

- **Two kinds of things in one table.** Drinks and customers belong in two tables.
- **The name as primary key.** Names change and repeat.
- **Several values in one cell**, such as `"Latte, Espresso"`. You can hardly search or count them later.
- **A new column for each value**, such as `drink1`, `drink2`, `drink3`. What if somebody orders four?

## Check yourself

1. What is a row, and what is a column?
2. Which two rules does a primary key have?
3. What does a foreign key do?
4. Why is it bad to save Mina's email in every order?

## Answers

1. A row is one thing, such as the latte. A column is a property that all of them have, such as the price.
2. It is different in every row, and it is never empty.
3. It points to a row in another table.
4. If the address changes, you must change it in many places. If you forget one, the data contradict each other.
