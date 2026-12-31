---
title: Backups
reviewed: 2027-01-01
reviewEveryMonths: 12
---

Computers break. People type `DELETE` without `WHERE`. Sooner or later you need a **backup**. The question is only whether you have one then.

## Think of a photo album

The house burns down. Is there a second album at your grandmother's? If it is on the shelf next to the first one, it does not help you.

## The 3-2-1 rule

- **3** copies of your data,
- on **2** different kinds of storage,
- **1** of them in another place.

## Saving: `pg_dump`

`pg_dump` writes the whole database into a file. It runs in the normal terminal, **not** in `psql`:

```bash
pg_dump --format=custom --file=cafe.dump "$DATABASE_URL"
```

- **`--format=custom`** is small, and you can later restore only parts of it.
- Your app can go on running. The file shows the exact state at the beginning.

If you want to read the file, take `--format=plain`. Then you get a text with `CREATE TABLE` and all the data.

## Restoring: `pg_restore`

First create an empty database, then fill it:

```bash
createdb cafe_restored
pg_restore --dbname=cafe_restored --no-owner cafe.dump
```

`--no-owner` means: "Do not look for the old users. Everything belongs to me."

Restore into a **new** database, never over the old one. Perhaps you still need the old one to compare.

## A backup that you have never tested is no backup

This is the most important sentence of this note. Many teams noticed only in an emergency that the file was empty, or that nobody knew the password.

Once a month:

1. Restore the backup into a new database.
2. Count something: `SELECT count(*) FROM orders;`.
3. Write down **how long it took**. Your website would be offline for that long.

## Two questions for the boss

| Question | Example of an answer | Means |
| --- | --- | --- |
| How much data may we lose? | "One hour at most" | Save at least every hour |
| How long may it take until everything runs again? | "Half a day" | Restoring must be faster than that |

In books, they are called **RPO** and **RTO**. A dump each night means: at worst, you lose a whole day.

## Back to 14:32

At 14:33, somebody deleted all the customers. The dump from last night is too old. Then you need **point-in-time recovery**, PITR for short.

PostgreSQL writes every change into a diary, the **WAL** (write-ahead log). If you have a full copy and the diary since then, you can go back to any second.

It takes work to set this up yourself. Services such as **Neon**, **Supabase** and **AWS RDS** can do it with a few clicks. This is one of the best reasons to pay for such a service. Look up how many days back it goes in *your* plan.

## A copy is not a backup

Big systems have a second server that copies everything immediately (*replication*). It helps if the first one breaks. But if you delete everything, it is deleted there too, one second later.

## Doing it automatically

A backup that you have to think of will be forgotten. Let a timer do it (`cron` on Linux), and let it **report** if something goes wrong. Your backups contain all your data, so encrypt them and protect them just as well as the database.

## Common mistakes

- **Never having tried to restore.**
- **The backup on the same computer.**
- **Backups without encryption** in an open cloud folder.
- **Keeping only the newest one.** If the mistake is three days old, it is in there too. Keep several: 7 days, 4 weeks, 12 months.

## Check yourself

1. What does the 3-2-1 rule say?
2. Why is replication not a backup?
3. What do you do with a backup once a month?
4. What does point-in-time recovery do?

## Answers

1. Three copies, on two kinds of storage, and one in another place.
2. A deletion is copied too, immediately.
3. Restore it as a test and check the data.
4. It brings the database back to any moment, for example to one minute before the mistake.
