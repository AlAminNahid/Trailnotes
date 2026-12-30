---
title: Backup and archival
reviewed: 2026-12-30
reviewEveryMonths: 12
---

## Backup strategy
A **backup** is a separate copy of your data, kept so that you can **restore it after something goes wrong**. A **backup strategy** is the plan that says what to copy, how often, where to keep it, for how long, and how you will prove that it works.

### Think of a spare key and a photocopy of your documents

You keep a spare house key with a neighbour and a photocopy of your passport in a drawer. If you lose the originals, you are inconvenienced but not stuck. You do not make the copies *after* losing the originals. A backup is the same: it only helps if it was made **before** the disaster, and stored **somewhere the disaster could not reach**.

### What backups protect against

- **Human mistakes.** Somebody runs `DELETE` without a `WHERE`, or drops the wrong table.
- **Bugs.** A new release corrupts data.
- **Hardware failure.** A disk or server dies.
- **Attacks.** Ransomware encrypts your data, or someone deletes it.
- **Disasters.** Fire, flood, or a whole cloud region going down.
- **Provider mistakes or account problems.**

### Replication is not a backup

A database replica is a live copy that keeps in step with the primary. That is excellent for availability, but if you delete data by mistake, the deletion is **copied to the replica a moment later**. A backup, by contrast, is a copy from a **point in time** that does not change when the live data does. You need both.

### What to back up

- **Databases,** the most important item.
- **Uploaded files** and other user content (images, documents).
- **Configuration,** such as server settings and infrastructure definitions. Keep these in version control where possible.
- **Secrets and keys,** stored very securely, since losing the encryption key can make other backups useless.
- **Code** (already in Git, but make sure the Git host itself is not your only copy of anything critical).

### Types of backup

| Type | What it copies | Pros and cons |
| --- | --- | --- |
| **Full** | Everything | Simple to restore, but slow and large |
| **Incremental** | Only what changed since the last backup of any kind | Small and fast, but restoring needs the full backup plus every increment |
| **Differential** | Everything changed since the last *full* backup | In between: bigger than incremental, simpler to restore |
| **Point-in-time recovery (PITR)** | A full backup plus a continuous log of changes | Lets you restore the database to a chosen moment, such as just before the mistake |

A common approach: a full backup every week, incremental backups every day, and a continuous log for point-in-time recovery.

### Two numbers that decide the plan

- **RPO (Recovery Point Objective):** how much **data** you can afford to lose, measured in time. If backups run every 24 hours, you could lose up to a day of data. If the business cannot lose more than 5 minutes, you need much more frequent copies or continuous logs.
- **RTO (Recovery Time Objective):** how long you can afford to be **down** while restoring. If the restore takes 6 hours, but the business can only be down for 1, the plan is not good enough.

Both are business decisions with a cost: smaller numbers need more frequent backups, faster storage and more automation.

### The 3-2-1 rule

A simple and widely used rule of thumb:

- **3** copies of your data (the live one and two backups),
- on **2** different kinds of storage or systems,
- with **1** copy kept **offsite** (another region or provider).

Also consider keeping at least one copy that cannot be changed or deleted for a set time (an **immutable** backup), which protects you against ransomware and against an attacker who gets into your account.

### A small, tested example

The idea in miniature, using SQLite from the command line:

```text
sqlite3 shop.db ".backup shop-backup.db"       # make a consistent copy while the database is in use
sqlite3 shop-backup.db "SELECT COUNT(*) FROM orders;"    # check the copy is readable and complete
```

For PostgreSQL, the usual tools are `pg_dump` and `pg_restore`:

```text
pg_dump -Fc shop > shop.dump                    # make a backup
createdb shop_restored
pg_restore -d shop_restored shop.dump            # restore it into a fresh database to test it
```

Managed databases from cloud providers offer automated daily backups and point-in-time recovery as settings you turn on. Check the retention period and where the copies are stored.

### Test your restores

> A backup you have never restored is only a hope.

Backups fail silently: the job stops running, the disk is full, a file is empty, the encryption key is lost. Regularly:

1. **Restore into a separate environment.**
2. **Check the data is complete and correct.**
3. **Time it,** to compare with your RTO.
4. **Write down the steps,** so anyone can follow them under stress.

### Good practice

- **Automate** backups. Manual ones get forgotten.
- **Monitor and alert** if a backup fails or does not run.
- **Encrypt** backups and control who can access them. A backup contains all your data.
- **Set a retention policy:** how long to keep daily, weekly and monthly copies, and delete the old ones.
- **Keep backups separate** from the production account and network, so one compromise cannot destroy both.
- **Document and rehearse** the recovery process.

### Common mistakes

- **Never testing a restore.**
- **Keeping backups on the same server or disk** as the original.
- **Treating a replica as a backup.**
- **Forgetting uploaded files or configuration.**
- **No alerting,** so you discover months later that backups stopped.
- **Unencrypted backups** with open access.

### Check yourself

Your shop takes a backup every night at 2 a.m. At 4 p.m. a developer deletes the orders table by mistake. How much data could you lose, and what would let you lose less?

**Answer:** Up to **14 hours**: everything since the backup at 2 a.m. **Point-in-time recovery** would lose far less, because it keeps a continuous log of changes and lets you restore the state just before the deletion. A replica would not help, because it copies the deletion too.

## Archival
**Archival** means moving **old data that is rarely used** out of your main database into cheaper, slower storage, while keeping it so that it can still be found when needed. The main database stays small and fast, and the old data is not lost.

### Think of old files in a storeroom

Your office desk holds the papers you use this week. Last year's papers go into a cabinet. Papers from ten years ago go to a storeroom in the basement. You can still get them if you really need them, but you do not keep them on your desk, because the desk would overflow and you would waste time searching through clutter.

Archival is moving data from the desk to the storeroom.

### The problem it solves

Data only grows. Every order, message, log line and transaction adds to it. After a few years:

- The database is **huge**, so queries, indexes, backups and restores all become slower.
- **Storage costs** rise, since fast, premium storage is expensive.
- Maintenance, such as schema changes, takes longer.
- Yet **most of this old data is almost never read.** People look at their recent orders, not those from five years ago.

### Everyday examples

- **Payment apps** often show only the last few months of transactions in the app. Older ones still exist, but are stored elsewhere and fetched on request. Billions of transactions kept in the main database forever would be costly and slow.
- **Instagram stories** disappear from view after 24 hours, but remain in your **archive**, a separate place for older items.
- **Railway and bank websites** hide very old tickets or statements until you ask for them.

### What to archive

Good candidates:

- Old orders, invoices and transactions that are finished and unlikely to change.
- Old logs and event data.
- Closed tickets and old messages.
- Records you must **keep for legal or audit reasons**, such as years of financial records, but rarely read.

Do not archive:

- Data that is still being updated.
- Data users need quickly and often.
- Data nobody will ever need again, such as expired login sessions. **Delete** it.

### How it is done

1. **Choose a rule,** such as "orders that are more than 12 months old and completed".
2. **Move them** to an archive: a separate table, a separate database, or cheap object storage (for example, a file in cold storage such as Amazon S3 Glacier).
3. **Delete them from the main database** only after confirming they have been copied safely.
4. **Run it automatically** as a scheduled job, regularly, in small batches so it does not slow the live system.
5. **Make retrieval possible,** even if slower: a "request old statements" feature, or an admin tool.

A tiny example of the move, using SQL:

```sql
CREATE TABLE orders         (id INTEGER PRIMARY KEY, placed_on TEXT, total INTEGER);
CREATE TABLE orders_archive (id INTEGER PRIMARY KEY, placed_on TEXT, total INTEGER);

INSERT INTO orders VALUES (1, '2022-03-10', 500), (2, '2023-07-01', 800),
                          (3, '2026-11-20', 300), (4, '2026-12-01', 900);

BEGIN;
INSERT INTO orders_archive SELECT * FROM orders WHERE placed_on < '2026-01-01';
DELETE FROM orders          WHERE placed_on < '2026-01-01';
COMMIT;

SELECT 'live', COUNT(*) FROM orders UNION ALL SELECT 'archive', COUNT(*) FROM orders_archive;
```

The result is:

```text
live|2
archive|2
```

Two old orders moved to the archive, and two recent ones stay in the live table. Doing both steps inside one **transaction** means that either both happen or neither does, so no order can be lost or counted twice.

### Where archives live

| Option | Cost | Retrieval |
| --- | --- | --- |
| Archive table in the same database | Moderate | Fast, but the database still grows |
| Separate cheaper database | Lower | Fast to moderate |
| Object storage (files such as Parquet or CSV) | Low | Slower, but fine for rare use |
| Cold or deep archive storage | Lowest | Can take minutes or hours to retrieve |

The older and rarer the data, the cheaper and slower the place you can keep it.

### Related ideas

- **Partitioning by date.** A big table is split into pieces by month or year, so old pieces can be detached and archived easily.
- **Retention policy.** Rules that say how long each kind of data is kept, and when it is archived or deleted. They are often set by laws and company policy.
- **Deletion.** Some data should eventually be **deleted** for good, especially personal data, when the law or the user requires it. Archiving is not an excuse to keep everything forever.

### Benefits

- A **smaller, faster** main database.
- **Lower cost.**
- **Faster backups and restores** of the live data.
- **Compliance,** by keeping what must be kept.

### Common mistakes

- **Deleting instead of archiving** data you may later be required to produce.
- **Archiving without testing retrieval.** An archive nobody can read is just a graveyard.
- **Moving data that is still in use,** which breaks features.
- **No backup of the archive.** Archived data also needs protection (see *Backup versus archival* below).
- **Keeping personal data forever** without a reason.

### Check yourself

A payments app has 5 billion transaction rows, and 99% of the reads touch only the last 90 days. What would you archive, where would you put it, and how would a user still get an old statement?

**Answer:** Archive the transactions that are older than 90 days and finished (or leave a little more room, such as a year). Put them in cheap object storage or a separate, cheaper database, sorted by date and account. The app gets a "request an old statement" button: a background job fetches the data and tells the user when the statement is ready.

## Backup versus archival
**Backup** and **archival** are often mixed up, because both involve storing a copy of data somewhere else. They do different jobs. A backup protects your **current data** against loss. Archival moves **old data** out of the way so the live system stays fast, while keeping the data available.

### Think of a photocopy and a storeroom

- **Backup** is making a **photocopy** of an important document you are using, and keeping it in a safe place. The original stays on your desk. If the original is lost, you use the copy.
- **Archival** is **moving** last year's papers from your desk to the storeroom. The desk is now tidy. The papers are not on the desk any more, but you can still fetch them.

One is about **safety**. The other is about **tidiness and cost**.

### Side by side

| | Backup | Archival |
| --- | --- | --- |
| **Purpose** | Recover from loss, damage or mistakes | Keep old data cheaply, and keep the live system small |
| **Data it handles** | Current, live data | Old, rarely used data |
| **Copy or move?** | **Copy.** The original stays in place | **Move.** Data leaves the main system |
| **When it is used** | After a disaster, a bug or a mistake | When someone needs old records |
| **How often it runs** | Regularly: daily, hourly, or continuously | When data passes an age or status rule |
| **How long it is kept** | Usually a limited time (days to months) | Often years, sometimes decades, by law or policy |
| **Speed of access** | Must be quick, since downtime is costly | Can be slow, because use is rare |
| **Storage type** | Reliable and quickly restorable | Cheapest suitable storage |
| **Key question** | "Can I get back to a working state?" | "Can I still find this old record if asked?" |

### Example: an online shop

- **Backup.** Every night, the shop copies its database and uploaded images to another region. A developer deletes a table by mistake, and the team restores last night's copy.
- **Archival.** Orders older than two years, already delivered and paid, are moved to a cheaper archive. The live orders table stays small, so the "my orders" page stays fast. If a customer asks for a three-year-old invoice, support retrieves it from the archive.

### They work together

A healthy system uses **both**, and they connect in two ways:

1. **Archives need backups too.** Archived data is still valuable, and sometimes required by law. If your archive is a single copy on one disk, one failure loses years of records. Protect it with its own backups.
2. **Archiving makes backups better.** With a smaller live database, backups are faster and cheaper, and restores take less time, which helps your recovery time.

### A quick way to decide

Ask what problem you are solving:

- "What if we lose this data, or damage it?" leads to **backup**.
- "This data is old, rarely used and making everything slower or costlier" leads to **archival**.
- "We must keep it for seven years for audits" leads to **archival, plus backups of the archive**.
- "We want to roll back to how things were yesterday" leads to **backup**.

### Common mistakes

- **Thinking an archive is a backup.** If the archive holds the only copy of old data, a failure loses it. And an archive does not contain your current data at all.
- **Thinking a backup is an archive.** Keeping thirty daily backups does not tidy your live database, and backup storage is designed for recovery, not for lookup.
- **Skipping one of them.** Without backups, one mistake is a disaster. Without archival, the live system slowly drowns in old data.
- **Mixing up retention.** Backups should be deleted when no longer needed. Archives follow legal and business retention rules.

### Check yourself

Your team moves all orders older than three years to cheap storage, and then deletes the old backups of them because "they are archived now". What risk have they created?

**Answer:** The archive is now the **only copy** of those orders. If it is damaged or deleted, they are gone for ever. An archive is not a backup, so it needs a backup of its own before the old ones are deleted.
