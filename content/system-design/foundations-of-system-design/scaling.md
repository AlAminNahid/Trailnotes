---
title: Scaling
reviewed: 2026-12-30
reviewEveryMonths: 12
---

## Vertical scaling
**Vertical scaling** (also called **scaling up**) means making a single machine more powerful: more CPU cores, more memory (RAM), faster or bigger storage. The system stays on one machine. The machine just gets stronger.

### Think of upgrading one delivery rider

A food delivery company has one rider on a bicycle, and orders are piling up. The company can make that **one rider** faster: give them a bike, then a scooter, then a car. Each upgrade carries more orders and travels faster.

But there is a limit. Even a rider in a helicopter is still one rider, with only so many hours in the day, and the upgrades get more and more expensive. That is vertical scaling.

### What it looks like

```text
Before:   [ server: 4 CPU cores, 8 GB RAM ]
After:    [ server: 32 CPU cores, 128 GB RAM ]       (same single server, upgraded)
```

On a cloud provider such as AWS, Google Cloud or Azure you choose a machine size. To scale vertically, you stop (or sometimes just resize) the machine and pick a bigger size. You might start with 8 GB of RAM and later move to 16, 32, 64, 128 GB and beyond, as long as you are willing to pay.

### Why it is attractive

- **Simple.** No code changes are usually needed. The same program runs on a bigger machine.
- **No new moving parts.** There is no load balancer to add and no need to split the data.
- **Easier for some jobs.** A database that must keep all its data together, or a program that needs a lot of memory for one large task, is often easiest to scale up first.
- **Quick to try.** It is often the fastest fix for "the server is struggling".

### Its limits

- **There is a ceiling.** The biggest machine available is still finite. You cannot keep growing forever.
- **Cost rises faster than power.** The largest machines usually cost much more per unit of power than mid-sized ones.
- **More power does not mean proportionally more speed.** Many programs have a part that cannot be shared across cores. The more of this part there is, the less extra cores help.
- **Often needs downtime.** Resizing may mean a restart, so the service is briefly down.
- **A single point of failure.** One machine, however strong, can still crash, lose power or be in a failing data centre, and then everything stops. (See *Single point of failure*.)

### Why extra power helps less and less

Say 20% of a program's work must run in order, one step after another, and the other 80% can be shared across cores. Even with unlimited cores, the 20% still takes the same time. This is known as **Amdahl's law**:

```js
const serialPart = 0.2;                     // 20% of the work cannot be split up

for (const cores of [1, 2, 4, 8, 64, 1000]) {
  const speedup = 1 / (serialPart + (1 - serialPart) / cores);
  console.log(`${cores} cores -> ${speedup.toFixed(2)}x faster`);
}
```

It prints:

```text
1 cores -> 1.00x faster
2 cores -> 1.67x faster
4 cores -> 2.50x faster
8 cores -> 3.33x faster
64 cores -> 4.71x faster
1000 cores -> 4.98x faster
```

Going from 8 to 64 cores (eight times the hardware) gives only about 40% more speed, and no number of cores will ever pass 5x. So paying for ever bigger machines gives **diminishing returns**.

### What to scale

A machine is made of parts, and it is wise to upgrade the part that is actually the bottleneck:

| Symptom | Likely bottleneck | Upgrade |
| --- | --- | --- |
| CPU is always near 100% | Processing power | More or faster cores |
| The program is swapping, or crashes with "out of memory" | Memory | More RAM |
| Reading and writing files or the database is slow | Disk | A faster disk (SSD), more storage |
| Requests are slow though CPU and RAM are free | Network, or waiting on another system | Look elsewhere before buying more power |

Measure first. Buying a bigger CPU for a disk problem is wasted money. (See *Load testing* in *Testing a system* for how to find the real limit.)

### When vertical scaling is a good choice

- You are early and want the simplest fix.
- The component is hard to split, such as a single relational database.
- The load is moderate and a bigger machine easily covers it.
- You want time to think while you plan a better design.

### Common mistakes

- **Scaling up before measuring.** Find the bottleneck first.
- **Relying on it forever.** It is a good first step, not a long-term answer for a growing product.
- **Forgetting the failure risk.** A big, expensive single machine is still a single machine.
- **Ignoring the cost curve.** The last few steps up cost far more than the first.

### Check yourself

A server's CPU sits at 15% but its memory is full and it is swapping to disk. Which resource would you scale up first?

**Answer:** The **memory**. The CPU is nearly idle, so more cores would change nothing. The server is slow because it uses the disk in place of the missing memory. Also check whether the program has a memory leak, because then more RAM would only delay the problem.

## Horizontal scaling
**Horizontal scaling** (also called **scaling out**) means handling more load by **adding more machines** and sharing the work between them, instead of making one machine bigger.

### Think of opening more tea stalls

A tea seller on a busy street has 500 customers every morning. Making the seller faster has limits. So the owner **opens more stalls**: three stalls, then ten. Customers spread out, nobody waits too long, and if one stall closes, the others keep selling.

That is horizontal scaling. The load is shared by many workers, not carried by one super-worker.

### What it looks like

```text
Before:   users --> [ server 1 ]

After:    users --> [ load balancer ] --> [ server 1 ]
                                      --> [ server 2 ]
                                      --> [ server 3 ]
```

A **load balancer** sends each request to one of the machines. When traffic grows, you add server 4, server 5, and so on. When it falls, you remove some to save money.

### Why it is powerful

- **Almost no ceiling.** You can keep adding machines, so capacity can keep growing.
- **Better availability.** If one machine fails, the others keep serving users. There is no single point of failure for the application servers.
- **Cheaper hardware.** Many ordinary machines usually cost less than one giant one.
- **Flexible cost.** With **auto-scaling**, the cloud adds machines when load rises and removes them when it falls, so you pay for what you use.
- **Rolling updates.** You can update one machine at a time with no downtime.

### The catch: servers must not hold private state

If a user logs in on server 1, and the next request goes to server 2, server 2 must also know they are logged in. If the login is stored only in server 1's memory, the user is suddenly "logged out".

```js
// Each server keeps sessions in its own memory
function makeServer(name) {
  const sessions = new Set();
  return {
    login: (user) => { sessions.add(user); return `${name}: ${user} logged in`; },
    isLoggedIn: (user) => `${name}: ${user} logged in? ${sessions.has(user)}`,
  };
}

const s1 = makeServer("server 1");
const s2 = makeServer("server 2");
console.log(s1.login("asha"));
console.log(s1.isLoggedIn("asha"));   // the next request happens to hit server 1: fine
console.log(s2.isLoggedIn("asha"));   // the next request hits server 2: she is "logged out"

// The fix: keep the sessions in one shared place that every server uses
const sharedSessions = new Set();     // think of this as Redis or a database
const shared = (name) => ({
  login: (user) => { sharedSessions.add(user); },
  isLoggedIn: (user) => `${name}: ${user} logged in? ${sharedSessions.has(user)}`,
});
const a = shared("server 1"), b = shared("server 2");
a.login("asha");
console.log(b.isLoggedIn("asha"));    // true, whichever server answers
```

It prints:

```text
server 1: asha logged in
server 1: asha logged in? true
server 2: asha logged in? false
server 2: asha logged in? true
```

This is why horizontally scaled applications are designed to be **stateless**: a server keeps nothing important in its own memory between requests. Anything that must be remembered (sessions, carts, uploaded files) goes into a **shared** place: a database, a cache such as Redis, or object storage.

### Other things to design for

- **A load balancer is needed** to share requests (see *Load balancer* in *Building blocks of a large system*).
- **Data is harder.** Application servers are easy to copy, but the database holds shared state, so it needs special techniques: replication and sharding (see *Scaling a database* below).
- **More machines, more to manage.** You need automated deployment, monitoring and logging across all of them.
- **Partial failure.** Some machines will fail while others work, and your code must cope.
- **Consistency across copies.** Keep configuration and software versions the same on every machine.

### When it is the right choice

- Traffic is large or very uneven, such as sale days, with big spikes.
- You need the system to survive machine failures.
- You are near the limit of the biggest sensible machine.
- The work can be split into independent requests, which is true for most web applications.

### Common mistakes

- **Storing user sessions or uploaded files on the server's own disk or memory.**
- **Adding servers when the real bottleneck is the database,** which every server shares. More servers just increase the pressure.
- **No health checks,** so the load balancer keeps sending users to a dead machine.
- **Scaling by hand.** Use automation, or traffic spikes will catch you unprepared.

### Check yourself

Your website runs on three servers behind a load balancer. Users complain that their shopping cart empties randomly. What is the most likely cause, and how do you fix it?

**Answer:** The cart is stored in the memory of **one server**, and the load balancer sends the next request to another one. Keep the carts in a shared place, such as Redis or the database, so that every server sees the same cart.

## Vertical versus horizontal scaling
**Vertical scaling** makes one machine stronger. **Horizontal scaling** adds more machines. Neither is always better. The right choice depends on what you are scaling and how much risk, cost and complexity you can accept.

### Think of moving house

Say you need more living space. You can **buy a bigger house** (vertical): everything stays in one place, but there is a limit to how big a house can be, it costs a lot, and moving is a big job. Or you can **buy a second house nearby** (horizontal): you can keep adding houses, and if one has a problem you can live in another, but now you must manage several places and travel between them.

### Side by side

| | Vertical (scale up) | Horizontal (scale out) |
| --- | --- | --- |
| **What you do** | Make one machine bigger | Add more machines |
| **Complexity** | Low. No code change usually | Higher. Needs a load balancer and stateless design |
| **Limit** | A ceiling: the biggest machine available | Very high. Keep adding machines |
| **Cost curve** | Gets expensive quickly at the top end | Grows more evenly with load |
| **Failure** | One machine, so one point of failure | Survives the loss of individual machines |
| **Downtime to scale** | Often needs a restart | Usually none. Add machines while running |
| **Data consistency** | Easy. One copy of the data | Harder. Data and state are spread out |
| **Best for** | Quick fixes, databases, tasks needing lots of memory | Web and application servers, high traffic, high availability |

### How they handle the same problem

A website gets busy:

- **Vertical:** upgrade the server from 8 GB to 64 GB RAM and from 4 to 16 cores. The site is faster. If the server dies, the site is down.
- **Horizontal:** run four 16 GB servers behind a load balancer. The site can handle more traffic, and if one server dies, three keep working.

In the second design, the failure of any one machine costs you a quarter of capacity, not everything. That resilience is often the real reason to scale out.

### Different parts, different answers

A real system uses both, depending on the component:

- **Application servers** are usually easy to scale **horizontally**, because each request is independent.
- **A relational database** is usually scaled **vertically first** (a bigger machine), because it must keep data consistent. Later it adds **read copies** and then **sharding** (see *Scaling a database* below), which is a form of horizontal scaling.
- **Caches** and **queues** are commonly scaled out into clusters.

### A practical path

1. **Measure** what is slow. Find the real bottleneck.
2. **Optimise first.** Fix slow queries, add a cache, add an index. Free speed beats bought speed.
3. **Scale up** when it is the quick, safe fix.
4. **Scale out** the stateless parts when you need more capacity or fewer single points of failure.
5. **Redesign data** (replicas, shards) when the database becomes the limit.

### Rules of thumb

- Start simple and **scale up first** if it solves the problem cheaply.
- Move to **scaling out** when you hit a ceiling, when costs balloon, or when you need to survive failures.
- Never rely on a single machine for something important.
- Do not make things horizontal until you have a real need. Complexity costs too.

### A third idea: scale the problem down

Sometimes the best way to scale is to **reduce the work**: cache results, compress responses, use a CDN, process slow tasks in the background with a queue. That is often cheaper than any amount of hardware.

### Common mistakes

- **"Horizontal is modern, so always use it."** It adds real complexity. Use it when you need it.
- **"Vertical is simple, so use it forever."** It has a ceiling, and a single point of failure.
- **Scaling the wrong layer.** Adding web servers will not help if every one waits on the same overloaded database.
- **Not measuring** before and after.

### Check yourself

A small startup's single database server is at 90% CPU. Would you first scale it up or shard it? Explain why.

**Answer:** Neither at first: look for slow queries and missing indexes, which are often the cause. If the database is still too busy, **scale it up**. That is quick and needs no change in the code. Sharding is complex and hard to undo, so it comes last.

## Single point of failure
A **single point of failure (SPOF)** is any one part of a system that, if it stops working, **stops the whole system**. Good design finds these parts and removes them, usually by keeping a spare.

### Think of a one-door shop

A shop has one door and one key held by one person. If that person is sick, or the lock breaks, nobody can enter and the whole shop is closed. The door is the single point of failure. If the shop had two doors and two key holders, one problem would not close it.

### How to find one

Walk through your system and ask of every part:

> **"If this dies right now, does the whole thing stop?"**

If yes, it is a single point of failure. Common ones:

- **One server** that runs the whole application.
- **One database** with no copy.
- **One load balancer** in front of many servers. (It protects the servers, but is itself unprotected.)
- **One data centre or one cloud region.**
- **One network link, one DNS provider, one payment provider.**
- **One person** who knows how to deploy or fix things. People count too.
- **One configuration file or secret** that everything depends on, with no backup.

```text
Has a SPOF:                                   No SPOF:

 users --> [ load balancer ] --> [ server ]    users --> [ LB 1 ] --+--> [ server 1 ]
                                    |                    [ LB 2 ] --+--> [ server 2 ]
                              [ database ]                              |
                                                                 [ DB primary ] <--> [ DB replica ]
```

### How to remove it: redundancy

The standard answer is **redundancy**: keep more than one of the critical part, so a spare can take over.

- **Several application servers** behind a load balancer.
- **Two or more load balancers,** so one can take over from the other.
- **A database replica** that can take over from the primary (this is called **failover**).
- **Several data centres or regions,** for protection against a whole site going down.
- **Backups,** which protect against losing data (see *Backup strategy* in *Backup and archival*).
- **Documentation and shared knowledge,** so no single person is essential.

Redundancy alone is not enough. You also need:

- **Health checks,** so the system notices a failure.
- **Automatic failover,** so the spare takes over quickly, without someone waking up at 3 a.m.
- **Testing the failover,** because an untested spare often fails when needed. Some companies deliberately switch things off in production to prove their system copes.

### Why it matters: the maths of availability

Systems are often described by their **availability**, the percentage of time they work. Higher is stricter:

| Availability | Allowed downtime per year |
| --- | --- |
| 99% | about 3.65 days |
| 99.9% | about 8.76 hours |
| 99.99% | about 52.6 minutes |

Now see what **chains** of parts do. When every part must work for the system to work (parts in series), the availabilities multiply:

```js
const part = 0.999;                         // each part works 99.9% of the time

const threeInSeries = part ** 3;            // all three must work
const twoInParallel = 1 - (1 - part) ** 2;  // fails only if both fail

console.log(threeInSeries.toFixed(6));      // 0.997003
console.log(twoInParallel.toFixed(6));      // 0.999999
```

Three 99.9% parts in a chain give only about **99.7%**, which is more downtime than any of them alone. But **two copies** of a 99.9% part, where either one can do the job, reach about **99.9999%**. Every extra part in a chain makes the system weaker, and every spare makes it stronger. (This assumes the two copies fail independently. If both sit in the same rack or region, they can fail together.)

### It is a cost trade-off

Removing every single point of failure is expensive. Two of everything, in several regions, costs real money and adds complexity. So decide by asking:

- **How bad is an outage?** A hobby blog can live with downtime. A payment system cannot.
- **How likely is it?** Disks fail, networks fail, humans make mistakes.
- **How much does the spare cost?**

Protect first what is **most critical and most likely to fail**.

### Common mistakes

- **Forgetting the "hidden" ones:** DNS, certificates that expire, one cloud account, one person with the passwords.
- **Adding a spare and never testing it.**
- **Redundancy that fails together,** such as two servers in the same data centre on the same power.
- **Adding a load balancer and calling the job done.** The load balancer may now be the weakest link.
- **Over-engineering.** Spend on resilience in proportion to what an outage costs.

### Check yourself

A website has three web servers, one load balancer and one database. Which parts are single points of failure, and how would you fix each?

**Answer:** The **load balancer** and the **database**. Add a second load balancer that can take over, and a database replica with automatic failover. The web servers are already safe, because there are three. Also check whether everything sits in the same data centre. If it does, that is a single point of failure too.

## Scaling a database
The database is usually the **hardest part to scale**, because every server shares it and it must keep the data correct. There are three main tools, and the usual order is: **index first, then replicate, then shard**. Each is more powerful than the last, and more complex.

### Think of a library that gets busier

A library at first has one librarian and a few shelves. As it grows:

1. You make a **catalogue** so people find books without walking every shelf (**indexing**).
2. You open **branches with copies of popular books** so more people can read at once (**replication**).
3. You split the books across several **buildings by topic** or by author's name, because one building cannot hold them all (**sharding**).

### 1. Indexing

An **index** is a separate, sorted lookup structure that lets the database find rows without reading the whole table. It works like the index at the back of a book.

Without an index, a query such as "find the user with this email" must read **every row**. We can watch that happen with the query plan:

```sql
CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, city TEXT);
-- (200,000 rows are inserted here)

EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'user150000@example.com';
-- SCAN users                                  <- reads every row

CREATE INDEX idx_users_email ON users(email);

EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'user150000@example.com';
-- SEARCH users USING INDEX idx_users_email (email=?)   <- goes straight to the row
```

Before the index, the database does a **scan**: it looks at all 200,000 rows. After it, the database does a **search** in a sorted structure (commonly a B-tree, whose lookups grow like log n) and reaches the row directly. On large tables this can turn seconds into milliseconds.

**Costs of an index:**
- **Extra storage,** because it is a second structure.
- **Slower writes,** since each insert, update or delete must also update the index.
- **Only helps** for the columns and query shapes it was built for.

So index the columns you **filter and join on often**, not every column. Indexing is the cheapest and first fix. Many "database is slow" problems are really "a missing index".

### 2. Replication

**Replication** keeps **copies** of the same data on several database servers. The usual design has one **primary** (also called leader or master) that takes all the writes, and one or more **replicas** (followers) that copy its changes and serve reads.

```text
           writes                    changes are copied
 app  ------------->  [ primary ] ---------------------> [ replica 1 ]
  |                                                  \--> [ replica 2 ]
  +---- reads -------------------------------------------> replicas
```

Benefits:

- **Read scaling.** Most applications read far more than they write. Reads can be spread across replicas.
- **Availability.** If the primary fails, a replica can be **promoted** to take over (failover).
- **Local reads.** A replica near the users can answer faster.
- **Spare for work like reports,** which should not slow down the main database.

Costs and risks:

- **Replication lag.** A replica may be a moment behind the primary. A user who just posted a comment might not see it if the next read goes to a lagging replica. This is the consistency trade-off behind the *CAP theorem* (see *Choosing a database*). Reading important, just-written data from the primary avoids it.
- **Writes are not scaled.** All writes still go to one primary, so replication helps with reads, not with write volume.
- **Failover is delicate.** Promoting a replica must be done carefully so that two machines never both think they are the primary.
- **The latest writes can be lost.** Usually the primary answers "saved" first and copies the change a moment later (**asynchronous** replication). If it dies in that moment, the replica that takes over never received the last changes. With **synchronous** replication, the primary waits until a replica has the change too. That is safer, but every write is slower.
- **A replica is not a backup.** If someone deletes data by mistake, the deletion is copied to the replicas too. You still need real backups.

### 3. Sharding

When one primary can no longer handle the **volume of data or writes**, you split the data into pieces called **shards**, and put each shard on its own database server. Each shard holds only part of the data.

```text
              +--> shard 1: users 3, 6, 9, 12 ...    (id % 3 is 0)
 app --router-+--> shard 2: users 1, 4, 7, 10 ...    (id % 3 is 1)
              +--> shard 3: users 2, 5, 8, 11 ...    (id % 3 is 2)
```

Here `id % 3` is the remainder after dividing the id by 3. It is always 0, 1 or 2, so every user belongs to exactly one shard.

The rule that decides which shard a row goes to is based on the **shard key**. Two common ways:

- **Hash-based:** `shard = hash(key) % number_of_shards`. Spreads data evenly.
- **Range-based:** for example, users A to H on shard 1 and I to Q on shard 2. Simple, but can be unbalanced.

```js
const shards = 3;
const shardOf = (userId) => userId % shards;       // hash-based (here, a simple modulus)

const count = [0, 0, 0];
for (let id = 1; id <= 9000; id++) count[shardOf(id)]++;
console.log("users per shard (hash):", count.join(", "));   // 3000, 3000, 3000

// Range-based on a key that grows over time: new users are always on the last shard
const rangeShard = (userId) => (userId <= 3000 ? 0 : userId <= 6000 ? 1 : 2);
const recent = [0, 0, 0];
for (let id = 8001; id <= 9000; id++) recent[rangeShard(id)]++;   // today's sign-ups
console.log("today's sign-ups (range):", recent.join(", "));      // 0, 0, 1000
```

It prints:

```text
users per shard (hash): 3000, 3000, 3000
today's sign-ups (range): 0, 0, 1000
```

The hash version spreads users evenly. The range version puts all of today's new users on one shard, a **hotspot**, while the others sit idle. Choosing the shard key is the most important sharding decision.

Costs and risks:

- **Much more complexity.** The application, or a router, must know where each row lives.
- **Queries across shards are hard.** A query or join that needs data from several shards is slow and awkward.
- **Transactions across shards are difficult.**
- **Rebalancing is painful.** Adding a shard changes where data lives (with plain `% n`, most rows move: going from 3 to 4 shards moves about 75% of them). Techniques such as *consistent hashing* reduce the movement.
- **A bad shard key is hard to undo.**

Because of all this, sharding is a **last resort**. Only shard when indexing, caching, bigger hardware and replicas are not enough.

### Putting it in order

| Step | Fixes | Complexity |
| --- | --- | --- |
| **Optimise queries and add indexes** | Slow reads from missing indexes or bad queries | Low |
| **Cache hot data** | Repeated reads of the same data | Low |
| **Scale up** (bigger machine) | General lack of power | Low |
| **Replicas** | Too many reads, need for failover | Medium |
| **Sharding** | Too much data or too many writes for one primary | High |

### Common mistakes

- **Jumping to sharding** when an index would fix the problem.
- **Indexing everything,** which makes writes slow and wastes space.
- **Sending all reads to replicas,** including reads right after a write.
- **Treating replicas as backups.**
- **Picking a shard key** that makes one shard hot or forces most queries to touch every shard.

### Check yourself

A query on a table of 5 million orders takes 3 seconds, and it filters by `customer_id`. What is the first thing you try, and why not sharding?

**Answer:** Add an **index** on `customer_id`. The database probably reads all 5 million rows to find a few. The index takes one command and may bring the time down to milliseconds. Five million rows is not much for one database, so sharding would add great complexity for a problem that you do not have.
