---
title: From an idea to tables
reviewed: 2027-01-01
reviewEveryMonths: 12
---

You can use tables now. But which ones do you need for *your* app? This note shows you a way that works every time, in five steps.

## Think of building a house

Before the first brick, there is a drawing. A wall on paper is moved in a minute. A wall made of stone is not. With tables it is the same: changing them later, with a million rows inside, is hard work.

## The example

Bean & Cup wants to offer courses:

> "People can book our coffee courses. A course, for example *Latte Art*, takes place on several dates. Each date has one trainer and a limited number of places. Guests book a place on a date. We want to know who has paid."

## Step 1: mark the nouns

Things that you want to know something about are often **nouns**: *guest, course, date, trainer, booking*. These become your tables.

Not every noun is a table. Ask: "Do I want to store **several facts** about it?"

- *Trainer*: name, phone. Yes, a table.
- *Places*: only a number. No, a column.

## Step 2: write down the properties

| Table | Columns |
| --- | --- |
| `guests` | name, email |
| `courses` | title, description, price |
| `trainers` | name, phone |
| `course_dates` | begins at, places |
| `bookings` | booked at, paid at |

Each fact goes to the thing that it **describes**. The price belongs to the course and not to the booking … or does it? What if the price goes up later? Then the booking also needs the price that was paid. You know this from `order_items`.

## Step 3: ask in both directions

For each pair, ask two questions:

- "Can **one** course have **many** dates?" Yes. "Can one date belong to many courses?" No. → **One to many.** The pointer is in `course_dates`.
- "Can one guest book many dates?" Yes. "Can one date have many guests?" Yes. → **Many to many.** You need a table in between. It is called `bookings`.

Always ask **both** questions. Most mistakes happen because somebody asked only one.

## Step 4: draw it

```text
courses  ──<  course_dates  >──  trainers
                   │
                   ^
               bookings
                   v
                   │
                guests
```

The side with the fork (`<`) is the "many" side. Such a drawing is called an **ER diagram** (entity relationship). Paper and pencil are enough. Free tools are dbdiagram.io and drawDB.

## Step 5: write it as SQL

```sql
CREATE TABLE guests (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  email text NOT NULL UNIQUE
);

CREATE TABLE trainers (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  phone text
);

CREATE TABLE courses (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL,
  price numeric(8, 2) NOT NULL
);

CREATE TABLE course_dates (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course_id  integer NOT NULL REFERENCES courses (id),
  trainer_id integer NOT NULL REFERENCES trainers (id),
  begins_at  timestamptz NOT NULL,
  places     integer NOT NULL
);

CREATE TABLE bookings (
  course_date_id integer NOT NULL REFERENCES course_dates (id),
  guest_id       integer NOT NULL REFERENCES guests (id),
  price          numeric(8, 2) NOT NULL,
  booked_at      timestamptz NOT NULL DEFAULT now(),
  paid_at        timestamptz,
  PRIMARY KEY (course_date_id, guest_id)
);
```

First come the tables that point to nobody, and then the others.

`paid_at` is a nice trick: if it is empty, the guest has not paid. If it is filled in, you know **when** at the same time. That is more than a `boolean` could say.

## Test it with questions

Before you build the app, ask your drawing the questions of the boss:

- "How many places are free on Saturday?" `places` minus the number of bookings. Works.
- "Which guests have not paid?" `paid_at IS NULL`. Works.
- "What does a trainer teach next week?" Works.
- "Who is on the waiting list?" Doesn't work! Is something missing? Ask the boss.

This is the cheapest test in the world. It costs only five minutes and paper.

## Common mistakes

- **Beginning with the app and not with the data.** The screen changes every month. Good tables stay for years.
- **Saving what you can calculate.** "Free places" as a column will be wrong at some time. Calculate it.
- **Planning for everything.** "Maybe we will sell bicycles one day." Build what you need now. `ALTER TABLE` exists.

## Check yourself

1. How do you find possible tables in a description?
2. A film has many actors, and an actor plays in many films. What do you need?
3. Why is `paid_at` better than `is_paid`?
4. Should "number of free places" be a column?

## Answers

1. Look for nouns about which you want to store several facts.
2. A table in between, for example `roles`, with `film_id` and `actor_id`.
3. It also says when the payment was made.
4. No. You can calculate it from `places` and the bookings.
