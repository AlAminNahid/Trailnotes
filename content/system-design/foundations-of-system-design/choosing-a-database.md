---
title: Choosing a database
reviewed: 2026-12-30
reviewEveryMonths: 12
---

## SQL versus NoSQL
**SQL (relational) databases** store data in tables with a fixed structure and connect those tables with relationships. **NoSQL databases** is a broad name for databases that use *other* ways to store data, such as documents, key and value pairs, wide columns, or graphs. Neither is better. They are good at different jobs.

### Think of a spreadsheet and a folder of notes

A **relational database** is like a set of well-organised spreadsheets. Every sheet has fixed columns, every row has the same shape, and one sheet can refer to another ("this order belongs to customer number 12").

A **document database** is like a folder of notes. Each note is a self-contained page, and different notes can contain different things. It is flexible, but you must look after the consistency yourself.

### SQL (relational) databases

Data lives in **tables** made of rows and columns. The structure (the **schema**) is defined first. You ask questions with the **SQL** language. Examples: PostgreSQL, MySQL, Oracle, SQL Server, SQLite.

```sql
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  total       INTEGER NOT NULL
);

-- all orders with the name of the customer who made them
SELECT customers.name, orders.total
FROM orders JOIN customers ON orders.customer_id = customers.id;
```

Strengths:

- **Relationships and joins.** Combining data from several tables is natural.
- **Strong correctness (ACID transactions).** A group of changes happens completely or not at all. This is vital for money and stock.
- **A fixed schema** keeps data tidy and rejects bad data.
- **Powerful queries.** You can ask almost any question about your data.
- **Mature,** with decades of tools and knowledge.

#### Why transactions matter

Moving 300 from one account to another needs two updates. If the program crashes between them, money would vanish. A transaction makes them one unit:

```sql
BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
COMMIT;      -- both changes become permanent together, or neither does
```

If something goes wrong before `COMMIT`, a `ROLLBACK` undoes everything. The balances stay as they were.

### NoSQL databases

NoSQL means "not only SQL". There are four main families:

| Type | Stores | Good for | Examples |
| --- | --- | --- | --- |
| **Key and value** | A value found by a key | Caches, sessions, simple lookups | Redis, DynamoDB |
| **Document** | JSON-like documents | Flexible, nested data like product catalogues | MongoDB, Couchbase |
| **Wide-column** | Rows with very many flexible columns | Huge amounts of writes, time-based data | Cassandra, HBase |
| **Graph** | Nodes and the links between them | Relationships: friends, recommendations | Neo4j |

A document looks like this. Notice that each product can carry different fields, and related data sits *inside* the document:

```json
{
  "_id": "shoe-17",
  "name": "Running shoes",
  "price": 2999,
  "sizes": [7, 8, 9, 10],
  "reviews": [{ "user": "asha", "stars": 5 }]
}
```

Strengths:

- **Flexible schema.** You can add new fields without changing the whole table.
- **Easy to spread across many machines (scale out).** Many NoSQL systems were designed for this.
- **Fast for simple access patterns,** such as "get this document by its id".
- **A natural fit** for some shapes of data, like nested documents or graphs.

Costs:

- **Weaker or different guarantees.** Some give up strict consistency or multi-record transactions for speed and scale (see *CAP theorem* below).
- **Fewer ready-made joins.** Related data is often copied into the document, which means duplicates and more work to keep them equal.
- **Queries are less free.** You often design your data around the questions you will ask.

### Side by side

| | SQL (relational) | NoSQL |
| --- | --- | --- |
| **Structure** | Tables with a fixed schema | Documents, key and value, columns or graphs |
| **Relationships** | Strong, with joins | Usually handled by the application or by copying data |
| **Transactions** | Strong (ACID) | Varies. Some have them, some limit them |
| **Schema changes** | Planned migrations | Flexible |
| **Scaling** | Easiest upwards. Spreading across machines needs more care | Often designed for spreading out |
| **Best for** | Orders, payments, accounts, anything needing correctness | Huge scale, flexible shapes, simple lookups |

### Myths to avoid

- **"NoSQL is faster."** Not in general. It depends on the job and the design. A well-indexed SQL database is very fast for many workloads.
- **"SQL cannot scale."** Many huge companies run on relational databases. It is just done differently. There are also **distributed SQL** databases, such as CockroachDB and Google Spanner, which spread tables over many machines and still offer SQL and transactions.
- **"NoSQL means no structure."** Your data still has structure. The structure just lives in your code instead of the database.
- **"You must choose one."** Big systems often use several databases, each for what it is best at.

### A sensible default

If you are unsure, start with a relational database such as PostgreSQL. It handles correctness, relationships and flexible queries, and it can take you very far. Add a NoSQL database when you meet a problem it solves better, such as a cache (key and value), or a huge stream of events.

### Common mistakes

- **Choosing by hype.** Choose by your data and your queries.
- **Using NoSQL for highly related, money-critical data** and then rebuilding joins and transactions by hand.
- **Forcing everything into tables** when the data is really a graph or a pile of varied documents.
- **Skipping schema thinking** because the database "does not need one". Your code still needs to know what the data looks like.

### Check yourself

A bank stores accounts and transfers. A blog stores posts with different optional fields. Which database type would you lean to for each, and why?

**Answer:** The bank: **relational**. A transfer changes two accounts, and both changes must succeed or fail together. The blog: a **document** database fits posts with different optional fields. PostgreSQL with a JSON column would also work well, so the blog is not a hard case.

## CAP theorem
The **CAP theorem** says that a distributed database, one that keeps its data on several machines connected by a network, can give you only two of three promises at once: **Consistency**, **Availability** and **Partition tolerance**. More exactly, when the network between its machines breaks, it must choose between being *consistent* and being *available*.

### Think of two bank branches

A bank has two branches that share one account. The phone line between them is how they stay in sync. One day the line goes down. A customer walks into Branch A and wants to withdraw money, while the same customer's family member is at Branch B.

Branch A has two choices:

1. **Refuse to serve** until the line is back, because it cannot check what Branch B has done. The customer is annoyed, but the balance can never be wrong. (*Consistency over availability.*)
2. **Serve the customer** using what it knows, and sort out the difference later. The customer is happy, but the two branches may now disagree. (*Availability over consistency.*)

You cannot have both while the line is down. That is the whole theorem in one picture.

### The three letters

#### Consistency (C)

Every read sees the **most recent write**, or an error. All machines agree on the data, so no matter which one you ask, you get the same up-to-date answer.

Example: you transfer money, and your balance is checked immediately afterwards. With consistency, the new balance shows from every device.

(This is a different idea from the word "consistent" in *ACID* transactions, which means data obeys the database rules. In CAP, it means all copies agree.)

#### Availability (A)

Every request to a working machine gets a **real answer**, not an error or a timeout, even if some machines or links are broken. The answer might not be the very latest.

Example: Instagram keeps showing you posts even if one of its data centres has a problem.

#### Partition tolerance (P)

The system keeps working even when the network **splits** and some machines cannot talk to others. Messages may be delayed or lost.

In a real distributed system, network problems **will happen**: cables are cut, switches fail, data centres lose contact. So you cannot wish partitions away. This is why the useful way to read CAP is:

> Partitions will happen, so when they do, **choose consistency or availability**.

### Why not all three?

Imagine two copies of a database, A and B, and the link between them is cut. A user writes a new value to A.

- If B is asked for that value, it can **answer with the old value** (available, but not consistent), or it can **refuse until it can check with A** (consistent, but not available).
- There is no third option that gives the correct latest value, immediately, when B cannot reach A.

### A small simulation

Two copies of one value, `v1`. The link is cut, and then someone writes `v2` to copy A.

```js
function cluster(mode) {
  const nodes = { A: "v1", B: "v1" };
  let partitioned = false;
  return {
    cut: () => { partitioned = true; },
    heal: () => { partitioned = false; nodes.B = nodes.A; },   // B catches up
    write(node, v) {
      if (partitioned && mode === "CP") return "error (cannot reach the other node)";
      nodes[node] = v;
      if (!partitioned) nodes.A = nodes.B = v;                  // normally both copies are updated
      return "ok";
    },
    read: (node) => nodes[node],
  };
}

for (const mode of ["CP", "AP"]) {
  const c = cluster(mode);
  c.cut();                                                      // the network splits
  console.log(mode, "write v2 to A  ->", c.write("A", "v2"));
  console.log(mode, "read from B    ->", c.read("B"));
  c.heal();                                                     // the network is repaired
  console.log(mode, "B after healing ->", c.read("B"));
}
```

It prints:

```text
CP write v2 to A  -> error (cannot reach the other node)
CP read from B    -> v1
CP B after healing -> v1
AP write v2 to A  -> ok
AP read from B    -> v1
AP B after healing -> v2
```

- **CP** refused the write. The system was unavailable for writing, but the copies never disagreed.
- **AP** accepted the write. It stayed available, but during the split B returned an older value (`v1`), and only caught up after healing.

### CP and AP systems in practice

| Choice | Behaviour during a split | Typical use |
| --- | --- | --- |
| **CP** (consistent, partition tolerant) | May refuse some requests to stay correct | Bank balances, stock counts, bookings, anything where wrong data is costly |
| **AP** (available, partition tolerant) | Keeps answering, may return older data for a while, then **eventually** agrees | Likes, feeds, product views, shopping carts, where slightly old data is fine |

CP does not mean that everything stops. Real CP systems usually have **three or five copies** and follow a simple rule: a write counts only when **more than half** of the copies have confirmed it. If the network splits three machines into a group of two and a group of one, the group of two is the majority and carries on. The lonely machine refuses, because it cannot know what the others are doing. Two groups can never both have a majority, so they can never disagree. (The simulation above has only two copies, so neither side has a majority and writing stops.)

AP systems are often called **eventually consistent**: if nobody writes for a while, all copies end up the same.

Databases are often described as CP or AP, but real products are usually **configurable**. Many let you choose, for each request, how many copies must confirm a read or write, so one database can behave more like CP or more like AP. Treat any "database X is AP" label as a simplification.

A single-machine database has no network split between its own copies, so CAP does not force a choice on it. The theorem matters once data is spread over several machines.

### It is a trade-off, not a rule you "pass"

Even when the network is healthy, there is a similar trade-off between **speed and consistency**: waiting for all copies to confirm a write is slower than confirming just one. So designing a distributed system is always about deciding **how much stale data you can accept, and how much waiting you can accept**.

### Common mistakes

- **Reading "pick two of three" literally.** You do not get to drop partition tolerance in a real network. The real choice is C or A during a partition.
- **Mixing up the two meanings of consistency.** CAP consistency (all copies agree) is not ACID consistency (rules are obeyed).
- **Assuming a database is always CP or always AP.** Check how it is configured.
- **Using AP for data that must be exact,** such as money.

### Check yourself

Which would you prefer during a network split: a social media site that may show a post count a few seconds old, or a ticket-booking site that may sell the same seat twice? Which letters does each choose?

**Answer:** The social media site chooses **availability** (AP): it is better to show a slightly old number than an error. The booking site chooses **consistency** (CP): it is better to say "please try again" than to sell one seat twice.

## How to pick a database
Pick a database by looking at **your data and what you will do with it**, not at what is popular. A small set of questions will get you to a sensible choice in most projects.

### Think of choosing a vehicle

You would not pick a vehicle by asking "which is best?". You ask: *How many people? How far? What road? What budget?* A bicycle, a bus and a truck are all "best" for different trips. Databases are the same.

### The questions to ask

#### 1. What does the data look like?

- Neat rows with the same fields for every record (users, orders)? Think **relational**.
- Varied, nested records where each item has different fields (product catalogues, content)? Think **document**.
- Simple "look up this by key" (sessions, cached results)? Think **key and value**.
- Links between things are the main point (friends, recommendations)? Think **graph**.
- A constant stream of timestamped events (sensor readings, logs)? Think **time-series or wide-column**.

#### 2. How correct must it be?

- Money, stock, bookings: values must be exact, and several changes must succeed or fail together. This points to a database with strong **transactions** and **consistency** (relational databases are the classic choice).
- Likes, views, feeds: a slightly old number is fine. This allows **eventual consistency** and more relaxed, easier-to-scale choices.

(This is the *CAP theorem* thinking from above.)

#### 3. What questions will you ask?

- Many different, unplanned questions with filtering, grouping and joins? A relational database gives the most freedom.
- A few known access patterns, such as "get the profile by user id"? Many NoSQL databases do this very fast, and you design the data around those patterns.
- Searching text? Add a **search engine**.

#### 4. How big will it get, and how fast?

- **Reads or writes per second** and **total data size** matter. A few thousand users fit easily on one ordinary relational database.
- Very high write volumes or data too big for one machine are the cases where distributed or wide-column databases start to make sense.
- Do not design for a billion users when you have a hundred. Do estimate roughly what you may need in a year or two.

#### 5. How do you grow it?

Ask how the database scales when it gets busy: bigger machine, copies for reading, or splitting data across machines. (See *Scaling a database* in the note *Scaling*.)

#### 6. What can your team run?

A database your team understands, can back up, and can fix at 3 a.m. is worth more than a theoretically better one nobody knows. Also consider the cost, and whether a managed (cloud) version is available.

### A quick guide

| Need | Good first choice |
| --- | --- |
| Orders, payments, accounts, inventory | Relational (PostgreSQL, MySQL) |
| Flexible product or content data | Document (MongoDB) or PostgreSQL with JSON |
| Cache, sessions, counters, rate limits | Key and value (Redis) |
| Text search with ranking and typos | Search engine (Elasticsearch, OpenSearch, Typesense) |
| Huge streams of writes over time | Wide-column or time-series (Cassandra, a time-series database) |
| Friend networks, recommendations | Graph (Neo4j) |
| Finding things with a similar *meaning*, as in AI search | Vector search (PostgreSQL with pgvector, or a vector database) |

### Example: an online shop

A real shop uses **more than one database**, each doing what it does best:

```text
 Users, orders, payments   -->  PostgreSQL     (exact, transactional)
 Product catalogue         -->  PostgreSQL or a document database
 Cart and sessions         -->  Redis          (fast, temporary)
 Search box                -->  Elasticsearch  (text search)
 Click and view events     -->  a wide-column or analytics store (huge volume)
```

Using several databases like this is called **polyglot persistence**. It is powerful, but each one is another thing to run, back up and keep in sync, so add them only when a real need appears.

### The simple rule

If you do not have a strong reason otherwise, **start with a relational database**. It covers correctness, relationships and flexible queries, and it handles more load than most people expect. Add specialised databases later, one at a time, when you can name the problem each one solves.

### Common mistakes

- **Choosing by hype or by what a famous company uses.** They have different problems and much bigger teams.
- **Choosing before you know your questions.** The queries decide a lot.
- **Optimising for scale you do not have** and giving up correctness you do need.
- **Using one database for everything** after it has clearly become the wrong tool, such as heavy text search on a plain table.
- **Forgetting backups and operations** when comparing options.

### Check yourself

You are building a food delivery app. Pick a database type for (a) orders and payments, (b) the live location of riders updated every few seconds, and (c) the restaurant search box. Explain each choice in one line.

**Answer:** (a) **Relational:** orders and payments must be exact and need transactions. (b) **Key and value, in memory (such as Redis):** the location changes every few seconds, only the latest one matters, and losing one update is harmless. (c) **A search engine:** it handles typing mistakes and shows the best matches first.
