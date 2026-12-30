---
title: Building blocks of a large system
reviewed: 2026-12-30
reviewEveryMonths: 12
---

## CDN
A **CDN (Content Delivery Network)** is a network of servers spread around the world that keep **copies of your static files** close to your users, so the files load faster and your own server does less work.

### Think of local warehouses

Imagine a company that makes phone covers in one factory in another country. If every customer order had to be shipped from that factory, delivery would be slow. So the company puts **warehouses** in each big city and stocks them with the popular items. Now most orders are delivered from a warehouse a few kilometres away.

A CDN does the same for files. Your server is the factory (called the **origin**). The CDN's nearby servers, called **edge servers**, are the warehouses.

### The problem: distance is slow

Data travels fast, but not instantly. A request between Mumbai and a server on the other side of the planet crosses many thousands of kilometres, and even at the speed of light in a cable, that adds up to well over a hundred milliseconds for the round trip, before the server has done any work. A page needs dozens of files, so the delay repeats.

Also, if every user downloads every image and video from your single server, that server gets overloaded.

### How a CDN works

```text
First request in a city (a cache miss):
  user (Mumbai) --> edge server (Mumbai) --> your origin server --> back to the edge
                    (saves a copy)            (far away)           --> user

Next requests in that city (a cache hit):
  user (Mumbai) --> edge server (Mumbai) --> user       (the origin is not touched)
```

1. A user asks for a file, such as an image. The request goes to the **nearest edge server**.
2. If the edge has a copy (a **cache hit**), it sends it straight away.
3. If not (a **cache miss**), the edge fetches it from your origin, keeps a copy, and sends it on.
4. Everyone nearby who asks next gets the saved copy.

A friend in the US posts a reel. When you open it in India, your copy comes from a nearby data centre, not from the US. After the first viewer nearby, it is already close for everyone else.

### What goes on a CDN

- Images, videos and audio
- JavaScript and CSS files
- Fonts
- Downloads, such as PDFs and installers
- Sometimes whole pages that are the same for everybody

These are **static content**: the same file for every user. Data that is different for each user and changes all the time, such as "my cart", normally comes from your own servers.

### How long does a copy live?

The edge keeps a copy for a time you control, using a header on the response:

```text
Cache-Control: public, max-age=86400
```

This means "any cache may keep this for 86,400 seconds (one day)". When that time ends, the edge asks your origin whether the file changed.

"Any cache" includes the **visitor's own browser**. It keeps its own copy for the same time, and that matters in the next section.

### Updating files: the freshness problem

If you change a file but edge servers still hold the old copy, users see the old version. There are two usual solutions:

- **Purge (invalidate)** the file on the CDN, so it fetches a fresh copy. This clears the CDN only. A visitor whose **browser** has saved the old file keeps seeing it until its time ends.
- **Put a version in the file name**, such as `app.3f9a1c.js`. A new version has a new name, so there is no old copy to worry about, neither on the CDN nor in the browser. This is why build tools add a short hash to file names, and it lets you cache them for a very long time.

### Benefits

- **Faster pages,** because files come from nearby.
- **Less load on your servers,** since most requests never reach them.
- **Handles traffic spikes,** because the load is spread across many edge servers.
- **More available,** since if one edge is down, others can serve the file.
- **Some protection from attacks,** as a big flood of traffic is absorbed at the edge.

### Common mistakes

- **Caching private data.** Never let personal responses (a user's profile, an invoice) be cached publicly.
- **Forgetting that old copies exist.** Plan how updates reach users: versioned names or a purge.
- **Setting a very long cache time on a file whose name never changes.** Users will be stuck with the old file.
- **Thinking a CDN replaces your server.** It only serves copies. Your origin still has to be correct and running.

### Check yourself

You change your website's logo, but visitors still see the old one. Give two possible fixes.

**Answer:** Give the new logo a **new file name**, such as `logo.v2.png`. This is the best fix, because it works for the CDN and for every browser. Or **purge** the old file on the CDN. Visitors whose browser saved the old logo may then still see it until its cache time ends.

## API gateway
An **API gateway** is a single front door for all the requests coming into your backend. It receives each request, checks it, and sends it on to the right service, so your inner services stay hidden.

### Think of a hotel reception

Guests do not walk into the kitchen, the laundry or the manager's office. They go to the **reception desk**. The receptionist checks who they are, answers what they can, and sends each request to the right department. Staff behind the desk are protected from random visitors.

The API gateway is the reception desk of your system.

### The problem it solves

Say your app has many backend services: users, products, orders and payments. Without a gateway, the mobile app must know the address of every service, handle login with each of them, and cope when one of them moves or changes.

```text
Without a gateway:                          With a gateway:

 app --> users service                       app --> [ API gateway ] --> users service
 app --> products service                                              --> products service
 app --> orders service                                                --> orders service
 app --> payment service                                               --> payment service
```

With a gateway, the client only knows one address, and the outside world never sees the internal structure.

### What an API gateway does

- **Routing.** `/users/...` goes to the users service, `/orders/...` to the orders service.
- **Authentication.** It checks the login token once, instead of every service doing it separately.
- **Rate limiting.** It stops one user or program from sending too many requests.
- **Hiding the backend.** Clients never see internal addresses, so you can change services freely behind it.
- **Request and response handling.** It can add headers, convert formats, and sometimes combine results from several services into one reply.
- **Logging and monitoring.** All traffic passes one place, which makes it easy to record and measure.
- **TLS (HTTPS) handling.** It can take care of encryption at the edge.

### Example: rate limiting

One of the most useful jobs of a gateway is to stop abuse. Here is a tiny version: each user may make at most 3 requests per time window.

```js
const limit = 3;
const counts = new Map();             // user id -> requests made in this window

function allow(userId) {
  const used = counts.get(userId) ?? 0;
  if (used >= limit) return false;    // too many: reject
  counts.set(userId, used + 1);
  return true;
}

for (let i = 1; i <= 5; i++) {
  console.log(`request ${i}:`, allow("asha") ? "allowed" : "blocked (429)");
}
counts.clear();                        // a new time window starts
console.log("after reset:", allow("asha") ? "allowed" : "blocked (429)");
```

It prints:

```text
request 1: allowed
request 2: allowed
request 3: allowed
request 4: blocked (429)
request 5: blocked (429)
after reset: allowed
```

Real gateways are more refined (they use sliding windows or token buckets, and store the counts in a shared place), but the idea is the same. The status code `429` means "Too Many Requests".

### API gateway or load balancer?

They sound alike but do different jobs, and they often work together:

| | Load balancer | API gateway |
| --- | --- | --- |
| **Main job** | Spread traffic across **copies of the same** server | Route requests to the **right service**, and apply rules |
| **Knows about** | Servers and their health | URLs, users, tokens, API rules |
| **Example** | 3 identical order servers, pick one | `/orders` goes to orders, `/payments` goes to payments |

A common layout puts a load balancer in front of the gateway, and another one in front of each service.

### Risks

- **It can become a single point of failure.** Everything goes through it, so run several copies of the gateway.
- **It adds one more hop,** and so a little delay.
- **Putting too much logic in it** turns it into a second, hard-to-change application. Keep it to routing, security and shared rules.

### Common mistakes

- **Putting business rules in the gateway.** The orders logic belongs in the orders service.
- **Trusting only the gateway for security.** Services should still protect themselves.
- **Running a single instance,** which makes the front door a weak point.

### Check yourself

A mobile app must call five different backend services. Name two benefits of adding an API gateway.

**Answer:** For example: the app needs to know only **one address**, so services can move or change without an app update. And the login check and rate limits are done in **one place** and not five times.

## Load balancer
A **load balancer** sits in front of several identical servers and **spreads the incoming requests among them**, so that no single server is overloaded and users keep getting answers even if one server fails.

### Think of a metro station

A busy metro station has many ticket counters and many entry gates. Imagine it had only one of each. Long queues would form, and if the one counter closed, nobody could travel. With many counters, the crowd spreads out, and if one closes, the others carry on.

A load balancer is the person at the entrance who points each traveller to a counter that is free.

### The problem

One server can handle only so many requests. When a big sale starts and a hundred thousand people arrive at once, a single server will slow down and then crash. The fix is to run several **copies** of the server, but then something must decide which copy gets each request. That is the load balancer.

```text
                              +--> server A
 users --> [ load balancer ] -+--> server B
                              +--> server C
```

Users only know one address, the load balancer's. They never see which server handled them.

### What it does

1. **Distributes traffic** across the servers.
2. **Checks health.** It regularly pings each server. If one stops answering, the load balancer stops sending it traffic.
3. **Allows growth.** You can add or remove servers behind it without users noticing.
4. **Improves availability.** One server can fail or be updated while the rest serve users.

### How does it choose a server?

Common strategies:

| Strategy | How it picks | Good when |
| --- | --- | --- |
| **Round robin** | Takes the servers in turn: A, B, C, A, B, C... | Servers are equal and requests take similar time |
| **Weighted round robin** | Same, but stronger servers get more turns | Servers differ in power |
| **Least connections** | Picks the server with the fewest active requests | Requests take very different amounts of time |
| **IP hash** | Uses the user's address to always pick the same server | The same user should keep hitting the same server |

### A small example

Round robin with a health check, so that a failed server is skipped:

```js
const servers = [
  { name: "A", up: true },
  { name: "B", up: true },
  { name: "C", up: true },
];
let next = 0;

function pick() {
  for (let tries = 0; tries < servers.length; tries++) {
    const s = servers[next];
    next = (next + 1) % servers.length;
    if (s.up) return s.name;          // skip servers that are down
  }
  return null;                        // everything is down
}

const first = [];
for (let i = 0; i < 6; i++) first.push(pick());
console.log(first.join(" "));         // A B C A B C

servers[1].up = false;                // server B crashes
const second = [];
for (let i = 0; i < 6; i++) second.push(pick());
console.log(second.join(" "));        // A C A C A C
```

It prints `A B C A B C`, and then, after B fails, `A C A C A C`. Users keep getting answers; they just never reach B.

### Layers: Layer 4 and Layer 7

You may hear these terms:

- A **Layer 4** load balancer looks only at network details (addresses and ports). It is very fast and simple.
- A **Layer 7** load balancer understands HTTP, so it can look at the URL, headers and cookies, and make smarter choices, such as sending `/images` to one group of servers.

### Sessions

If a user logs in on server A and the next request goes to server B, B must also know they are logged in. Two approaches:

- **Sticky sessions.** The load balancer keeps sending the same user to the same server. Simple, but if that server fails, the user loses the session, and load may spread unevenly.
- **Shared session store.** Servers keep session data in a shared place (such as a cache or database), so any server can serve any user. This is the usual better choice, and it works best when servers are **stateless**.

### Who watches the watcher?

A single load balancer is itself a single point of failure. Production systems run **at least two**, so that if one fails the other takes over. Cloud providers offer managed load balancers that already handle this.

### Examples you will meet

NGINX, HAProxy, and the managed load balancers from AWS, Google Cloud and Azure.

### Common mistakes

- **Using only one load balancer** and hoping it never fails.
- **Storing user data on a single server's memory** while using many servers.
- **Forgetting health checks,** so traffic keeps going to a dead server.
- **Believing the load balancer fixes a slow database.** It spreads application traffic. If every server hits the same slow database, you need to fix the database.

### Check yourself

Your three servers are identical, but some requests take 10 seconds and others take 10 milliseconds. Which strategy fits better, round robin or least connections? Why?

**Answer:** **Least connections.** Round robin only counts turns, so one server could receive several of the 10-second requests and get stuck while another is free. Least connections sees which server is busy and avoids it.

## Cache
A **cache** is a small, very fast storage that keeps a **copy of data you use often**, so you do not have to fetch it from the slower, original place every time.

### Think of the counter at a shop

In a big supermarket, the full stock sits in the aisles and the warehouse. But near the billing counter there is a small rack with the things people grab most: chocolates, batteries, gum. Reaching that rack takes a second. Going to the warehouse takes much longer.

The rack is a cache. It is small, it holds only popular items, and it saves a long trip.

### The problem

Your database holds everything, but reading from it takes time: the query has to run, data may come from disk, and the database may be shared by thousands of users. If the same "top 10 products" list is asked for a million times a day, running the same query a million times is wasteful.

A cache stores the answer once in fast memory, and serves it from there.

### How it works

```text
request --> check the cache
              |-- found (cache HIT)  --> return it quickly
              |-- not found (MISS)   --> read from the database
                                         --> save the answer in the cache
                                         --> return it
```

This pattern is called **cache-aside**, and it is the most common one. The application checks the cache first and fills it when needed.

### Why it is fast

A cache usually lives in **memory (RAM)**, which is far faster than reading from a disk-based database, and it is often right next to your application. A popular tool is **Redis**, an in-memory store that holds data as key and value pairs (for example, the key `top-products` and a value with the list). Memcached is another.

### An example

Here is cache-aside with a pretend slow database. We count how many times the database is really used.

```js
let dbCalls = 0;

function slowDatabaseLookup(productId) {
  dbCalls++;                                   // pretend this takes 500 ms
  return { id: productId, name: "Product " + productId };
}

const cache = new Map();
const ttl = 60;                                // keep each copy for 60 seconds
let now = 0;                                   // a pretend clock, in seconds

function getProduct(productId) {
  const saved = cache.get(productId);
  if (saved && saved.expires > now) return saved.product;      // HIT
  const product = slowDatabaseLookup(productId);               // MISS, or too old
  cache.set(productId, { product, expires: now + ttl });
  return product;
}

const requests = [1, 2, 1, 1, 2, 3, 1, 2, 1, 1];            // product 1 is very popular
for (const id of requests) getProduct(id);

console.log("requests:", requests.length);     // 10
console.log("database calls:", dbCalls);       // 3

now = 61;                                      // a minute later, the copies are too old
getProduct(1);
console.log("after a minute:", dbCalls);       // 4
```

Ten requests caused only three database calls, one for each different product. The more repetitive the traffic, the more work the cache saves. After a minute the saved copy is too old, so the next request reads the database again and gets fresh data.

### The hard part: stale data

When the original data changes, the cached copy is now **out of date**. There are two usual defences:

- **TTL (time to live).** Each item expires after some time, for example 60 seconds, and the next request reloads it.
- **Invalidation.** When data changes, delete or update its cached copy right away.

> "There are only two hard things in computer science: cache invalidation and naming things."

How stale is acceptable depends on the data. A product's description can be a few minutes old. A bank balance cannot.

### When the cache gets full

Memory is limited, so a cache must throw something out when it fills up. This is called **eviction**. The common rule is **LRU (least recently used)**: remove the item that has not been used for the longest time.

### What to cache

Good candidates:

- Data that is **read often and changes rarely**: product lists, settings, a user's profile.
- Results of **slow or expensive** operations: a heavy report, a complex query.
- Data where **slightly old values are fine**: like counts, view counts.

Poor candidates:

- Data that changes every second and must be exact.
- Data that is rarely requested (the cache just fills with things nobody wants).
- Sensitive data that must never be shared between users.

### Where caches live

Caches appear at many levels: the browser, the CDN, your application's memory, a shared cache such as Redis, and the database itself. The closer to the user, the faster, but the harder to keep fresh.

### Common mistakes

- **Not planning for stale data.** Decide how old is too old, before you cache.
- **Caching everything.** Cache what is expensive and popular. The rest only wastes memory.
- **Treating the cache as the only copy.** A cache can be emptied at any time. The database is the source of truth.
- **A cache stampede.** When a hugely popular item expires, thousands of requests miss at once and hit the database together. Techniques such as staggered expiry or letting only one request reload help.

### Check yourself

Your site shows a "number of likes" and a "bank balance". Which one is safer to cache for a minute, and why?

**Answer:** The number of likes. If it is a minute old, nobody is harmed. A bank balance that is a minute old can lead to a wrong decision, such as spending money that is already gone.

## Search engine
In system design, a **search engine** is a special service (such as **Elasticsearch**, OpenSearch or Typesense) built to answer text-search questions very quickly: *find all products that match "red shoes", even with a spelling mistake, and show the best matches first.*

### Think of the index at the back of a book

If you want every page of a textbook that mentions "photosynthesis", you do not read the whole book. You open the **index** at the back: it lists each word and the pages it appears on. You jump straight to the answer.

A search engine builds exactly that kind of index for all your text.

### Why a normal database is not enough

A database is excellent at exact questions: "the order with id 1234", or "all users from India". Searching for words inside text is harder:

```sql
SELECT * FROM products WHERE name LIKE '%red shoes%';
```

A pattern starting with `%` cannot use a normal index. The database must **read every row** and look inside each name. With millions of products, that is slow. It also cannot cope with:

- a misspelling ("reed shoos"),
- a different word order ("shoes red"),
- ranking (which result is the *best* match?),
- suggestions as you type ("Did you mean Apple?").

(Many databases do have some full-text search features, and for small sites those are often enough. A dedicated search engine is for when you need more speed, scale or features.)

### The key idea: an inverted index

A search engine does the work **in advance**. When a document is added, it breaks the text into words and records, for each word, which documents contain it. This is called an **inverted index**.

Here is a tiny version:

```js
const products = [
  { id: 1, name: "red running shoes" },
  { id: 2, name: "blue running shoes" },
  { id: 3, name: "red leather bag" },
];

// Build the index once: word -> ids of products that contain it
const index = new Map();
for (const p of products) {
  for (const word of p.name.split(" ")) {
    if (!index.has(word)) index.set(word, new Set());
    index.get(word).add(p.id);
  }
}

function search(query) {
  const sets = query.split(" ").map((w) => index.get(w) ?? new Set());
  const [first, ...rest] = sets;
  return [...first].filter((id) => rest.every((s) => s.has(id)));   // must contain every word
}

console.log(search("red"));            // [ 1, 3 ]
console.log(search("running shoes"));  // [ 1, 2 ]
console.log(search("red shoes"));      // [ 1 ]
```

The index is built once, and every search is just a quick lookup of words instead of a scan of all products. Real engines add much more: lower-casing, removing endings (so "running" matches "run"), allowing typos, and scoring each result.

### What a search engine adds

- **Speed** on huge amounts of text.
- **Relevance ranking.** The best matches come first.
- **Typo tolerance** and suggestions.
- **Filters and facets,** such as brand, price range or colour.
- **Autocomplete** while the user types.
- **Language handling,** such as different scripts and word forms.

### How it fits into a system

In an online shop, the main database stays the **source of truth**. A copy of the searchable fields is sent to the search engine, and the app's search box talks to it.

```text
 write:   app --> database  ----(copy the changes)---->  search engine
 search:  app --> search engine --> list of product ids --> (load details if needed)
```

Because it is a copy, the search engine can be a little behind the database. That is usually fine for search, but it means you need a process that keeps them in sync, and you should never treat the search engine as your only copy of the data.

### When to add one

- Users search by words and expect Amazon-or-Flipkart-like search.
- You have a lot of text and `LIKE` queries are slow.
- You need ranking, typos or filters.

If your site has a few hundred items and a simple filter, you may not need one yet. Start with your database's own features.

### Common mistakes

- **Using it as the main database.** It is built for searching, not for being the safe, exact record of your data.
- **Forgetting to keep it in sync.** Deleted or changed products must be updated in the index too.
- **Adding it too early,** which is one more system to run and monitor.
- **Judging results only by "does it match".** Good search is about showing the *right* result first.

### Check yourself

Why can `WHERE name LIKE '%shoes%'` be slow on a table with ten million rows, while an inverted index answers instantly?

**Answer:** The `%` at the start means that the word can be anywhere, so a normal index cannot help, and the database reads all ten million names. An inverted index has already listed which products contain "shoes", so the engine goes straight to that list.

## Message queue
A **message queue** is a waiting line for tasks. One part of the system drops a message into the queue and moves on, and another part picks messages up later and does the work. This lets the system answer the user quickly while slower work happens in the background.

### Think of a restaurant order slip

At a busy restaurant, the waiter takes your order, writes a slip, pins it on the kitchen rail, and goes to the next table. They do not stand at the stove until your food is cooked. The cooks take slips from the rail one by one.

The rail is the queue, the waiter is the **producer**, and the cooks are the **consumers** (also called workers).

### The problem

When a user places an order, a lot must happen: reserve the stock, charge the card, send an email, send a push notification, tell the warehouse. If the app does all that **before** replying, the user waits, and if the email service is down, the order might fail for a reason unrelated to buying.

With a queue, the app does the essential part, puts the rest on the queue, and answers quickly. Which part is essential? **Everything that decides whether the answer may be "yes".** The stock must be reserved before you say "order accepted". Otherwise two people can buy the last item. The email can wait.

```text
 user --> app: reserves the stock, then "order accepted!"   (quick reply)
            |
            +--> queue: [send email] [send notification] [notify warehouse] ...
                          |
                          +--> workers pick these up and do them in the background
```

### The parts

- **Producer.** The part that creates a message ("send a confirmation email to this address").
- **Queue (the broker).** Stores messages safely until someone takes them. Examples: RabbitMQ and Amazon SQS. Apache Kafka is often used for the same job, but it works like a **logbook**: messages stay in it after they are read, and each reader remembers its own place, so several readers can use the same messages.
- **Consumer (worker).** Takes a message and does the job.

### A small example

```js
const queue = [];
let stock = 2;                                        // only two items are left

function placeOrder(orderId) {
  if (stock === 0) {
    console.log(`order ${orderId} refused: sold out`);
    return;
  }
  stock--;                                            // essential: done before the reply
  console.log(`order ${orderId} accepted`);           // the user gets this immediately
  queue.push({ task: "send-email", orderId });        // the slow work is deferred
  queue.push({ task: "notify-warehouse", orderId });
}

async function worker() {
  while (queue.length > 0) {
    const job = queue.shift();                        // take the oldest message first
    await new Promise((r) => setTimeout(r, 10));      // pretend the job takes time
    console.log(`  worker did ${job.task} for order ${job.orderId}`);
  }
}

placeOrder(101);
placeOrder(102);
placeOrder(103);
console.log("replied to all three users");
worker();
```

It prints:

```text
order 101 accepted
order 102 accepted
order 103 refused: sold out
replied to all three users
  worker did send-email for order 101
  worker did notify-warehouse for order 101
  worker did send-email for order 102
  worker did notify-warehouse for order 102
```

All three users got their reply **before** any background job ran, and the jobs were done in the order they arrived (first in, first out). The third user got an honest "no", because the stock was checked and reduced before the reply.

### What a queue gives you

- **Speed for the user.** The reply does not wait for slow tasks.
- **Smoothing out spikes.** If 100,000 orders arrive in a minute, they wait in the queue, and workers process them at a steady pace instead of the system collapsing.
- **Decoupling.** The sender does not need to know who handles the message or whether the handler is busy or briefly down. Messages wait safely.
- **Retries.** If a worker fails, the message can be tried again later.
- **Easy scaling.** If the queue grows, add more workers.

### Things to design for

- **A message may be delivered more than once.** Most queues promise "at least once" delivery. So workers should be **idempotent**: doing the same job twice must not cause harm (for example, check whether the email for this order was already sent).
- **Failures.** After several failed attempts, a message is usually moved to a **dead-letter queue**, so people can look at it instead of it blocking everything.
- **Order.** A simple queue is first in, first out, but with many workers, jobs can finish in a different order. If order matters, design for it.
- **The user may need the result later.** "Order accepted" is not the same as "order delivered". Show clear status.

### When not to use a queue

If the user needs the result right now, such as "is this password correct?", the work must be done before replying. Queues are for work that can wait a little.

### Common mistakes

- **Putting something on the queue that decides the answer,** such as the stock check, or something that the user must see immediately.
- **Workers that are not idempotent,** causing double emails or double charges.
- **Ignoring the queue length.** A queue that keeps growing means workers cannot keep up. Monitor it.
- **Losing messages** by using a queue that does not store them durably.

### Check yourself

A worker sends the confirmation email, then crashes before telling the queue that it finished. What will the queue do, and how should the worker be written to cope?

**Answer:** The queue never heard that the job was finished, so it delivers the message **again**, and the customer could get two emails. The worker must be **idempotent**: it records "email for order 101 sent" and checks this before sending. A crash exactly between sending and recording can still cause a second email. For an email that is acceptable. For a payment, you also send a unique id, so the payment provider can refuse a second charge.

## Services
A **service** is a part of the system that does **one clear business job** and can run, be changed, and scale on its own. In an online shop, you might have a user service, a product service, an order service and a payment service. Splitting an application like this is the idea behind **microservices**.

### Think of departments in a company

A big company does not have one person doing everything. It has departments: sales, accounts, support, delivery. Each department knows its own work, has its own staff, and talks to the others by clear requests ("please send us the invoice"). If one department is overloaded, you hire more people there, without changing the rest.

Services are the departments of your software.

### Monolith versus services

```text
Monolith:                          Services:

 +---------------------+            +-------+   +----------+   +---------+   +---------+
 | users, products,    |            | Users |   | Products |   |  Orders |   | Payment |
 | orders, payment ... |            +-------+   +----------+   +---------+   +---------+
 | (one program)       |              own DB       own DB         own DB        own DB
 +---------------------+
```

Each service has its own code, its own deployment and usually **its own database**, and the others cannot reach into it directly. They talk through **APIs** (for example HTTP) or through a **message queue**.

### An example: placing an order

1. The app calls the **Order service**: "create an order".
2. The Order service asks the **Product service**: "**reserve** one of this item for me". Only asking "is it in stock?" is not enough, because someone else could buy the last one a moment later.
3. It asks the **Payment service**: "charge this card". If the payment fails, it tells the Product service to release the item again.
4. It puts a message on the queue so a **Notification service** sends the email.

Each step is a small service doing its own job.

### Why split into services

- **Scale what is busy.** If only search is under heavy load, add copies of the search service alone.
- **Isolation of failures.** If the recommendations service crashes, people can still buy things.
- **Independent teams.** Each team owns a service, and can build, test and release without waiting for everyone.
- **Freedom of technology.** One service can use a different language or database if that suits it better.
- **Smaller, simpler codebases,** each easier to understand.

### What it costs

Services are not free. Splitting a program into several programs that talk over a network creates new problems:

- **The network can fail or be slow.** A normal function call almost never fails. A call to another service can time out.
- **Data is spread out.** You can no longer update orders and stock in one database transaction. Keeping data correct across services is hard.
- **Harder to debug.** One request now passes through many services, so you need good logging and tracing.
- **More to run.** Many deployments, many pipelines, more monitoring.
- **Versioning.** When one service changes its API, everyone who calls it must keep working.

### How to draw the boundaries

A good service matches a **business capability** (orders, payments, notifications), not a technical layer (a "database service" or "controller service"). Signs of a good boundary:

- It can be explained in one sentence.
- It mostly works on its **own data**.
- Changes in it rarely force changes in others.

If two services must change together every time, or call each other constantly, they probably belong together.

### When to use services

Start with a well-organised monolith (see *Monolith architecture* in *Design levels: HLD and LLD*). Move to services when you have a real reason: a big team that blocks itself, parts with very different scaling needs, or parts that must fail separately. Moving too early means paying all the costs and getting none of the benefits.

### Common mistakes

- **Too many tiny services** ("nano-services") that cost more to run than they are worth.
- **Sharing one database between services.** That hides the coupling, and a change in one table can break many services.
- **Chains of synchronous calls.** If A calls B, B calls C, and C calls D, one slow service slows all of them. Use queues where you can.
- **No plan for failure.** Always set timeouts and decide what to do when a service is down.

### Check yourself

Your app has an Orders part and a Payments part. Give one reason to split them into two services, and one risk that you take on by doing so.

**Answer:** A reason: each part can fail or grow **alone**. If payments are down, people can still see their orders. A risk: the two now talk over a **network**, and you can no longer save an order and a payment in one database transaction. So you must plan for the case where one succeeds and the other fails.
