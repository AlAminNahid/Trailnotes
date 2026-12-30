---
title: "Design levels: HLD and LLD"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

## High-level design (HLD)
**High-level design (HLD)** is the big-picture plan of a system: which major parts it has, what each part does, and how the parts connect. It is a view from above, so you see the whole system and not the details inside each part.

### Think of a floor plan

When you build a house, the architect first draws a **floor plan**: where the rooms are, where the doors connect them, where the kitchen and bathrooms go. It does not show the colour of the paint or the brand of the taps. You can look at it and understand the whole house in a minute.

HLD is the floor plan of a software system. It is usually drawn as **boxes and arrows**.

### What an HLD shows

- The **main parts**: the client (app or website), servers, databases, caches, queues, and so on.
- The **responsibility** of each part, in a few words.
- The **connections**: who talks to whom.
- The **technology choices** at a high level, such as which type of database or which frontend and backend technology.
- How the system will **scale**, handle **failures** and stay **secure**.

### An example: an online shop

```text
                        +-----------+
   Customer  ---->      |    CDN    |   (images, scripts, static files)
   (app / web)          +-----------+
        |
        v
  +---------------+      +---------------+
  | Load balancer | ---> |  API gateway  |
  +---------------+      +---------------+
                                  |
        +------------+------------+------------+
        |            |            |            |
   +---------+  +---------+  +---------+  +---------+
   |  Users  |  | Products|  |  Orders |  | Payment |    <- services
   +---------+  +---------+  +---------+  +---------+
        |            |            |            |
   +-------------------------------------------------+
   |   Database      Cache      Queue      Search     |
   +-------------------------------------------------+
```

(The bottom box is simplified. In a real system, each service usually has a database of its own.)

At this level you do not see a single line of code. But you can already answer important questions: *What happens if the Orders service is slow? Where can we add more machines? What gets cached?*

The boxes do not come first, though. Every design starts with its **requirements**. Write down two short lists before you draw anything:

- **What the system must do:** "customers can search products, place an order and pay".
- **How well it must do it:** "about 10,000 orders a day, pages in under half a second, and no order may ever be lost".

The second list decides most of the boxes. A shop with 100 orders a day does not need the picture above.

### The questions HLD answers

1. **What are the main components?** (the boxes)
2. **How do they communicate?** (the arrows: direct calls, a queue, and so on)
3. **Which database type fits the data?** (see the note *Choosing a database*)
4. **How will it grow?** (more servers, a load balancer, copies of the database)
5. **What if something fails?** (backups, copies, fallbacks)
6. **How is it secured?** (who can reach what)

### The technology choices in HLD

HLD is also where the big technology choices are made: the frontend and backend technology, the kind of database, whether to put a cache or queue in the system, and whether to run one big application or many smaller services. These choices are hard to change later, so they get the most thought.

### Who does it, and when?

Architects and senior engineers usually draw the HLD, but in small teams the same developer does it. It is done **early**, before the detailed coding starts, and it is updated as the system grows. A good habit is to be able to explain your whole system in one picture.

### Why it matters

A bad high-level design is very expensive to fix. If the wrong database was chosen, or everything depends on one machine, you may have to rebuild large parts of the system. Mistakes in the details are easy to fix compared to mistakes in the big picture.

### Common mistakes

- **Drawing too much detail.** If a diagram needs a page of explanation, it is no longer high-level.
- **Boxes without reasons.** Each box should exist to solve a problem you can name.
- **Forgetting the arrows.** The connections between parts are where most problems hide.
- **Never updating it.** A diagram that no longer matches the real system misleads people.

### Check yourself

Draw an HLD for a simple note-taking app with a mobile app, a backend and a database. Which one arrow is the most important to protect, and why?

**Answer:**

```text
mobile app --> backend --> database
```

The arrow between the app and the backend needs the most protection, because it crosses the public internet and anyone can send requests to it. It needs HTTPS and a login check, and the backend must check that each user sees only their own notes. The arrow to the database should stay on a private network, so nobody outside can reach it at all.

## Low-level design (LLD)
**Low-level design (LLD)** is the detailed plan of how one part of the system is built on the inside: its database tables, its API endpoints, its classes and functions, and exactly what should happen in each situation. It is the level at which engineers write code.

### Think of the builder's drawings

After the architect draws the floor plan, the builders need much more detail: the exact size of each wall, where each electrical socket goes, how the pipes join. Those drawings are the **low-level design**. They turn the plan into something that can actually be built.

### What an LLD contains

- **Database schema.** The tables, their columns and types, the keys, and how tables relate.
- **API endpoints.** The URLs and methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), what each one receives, and what it returns.
- **Classes, functions and modules.** How the code is organised, and who is responsible for what.
- **Business logic.** The exact rules: what happens in each case.
- **Error handling.** What to do when something goes wrong, and what message to show.

### An example: "place an order"

The HLD says: *there is an Orders service, and it talks to a Payment service and a database.* The LLD of the Orders service goes much deeper.

**Table (schema):**

```sql
CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  user_id     INTEGER NOT NULL,
  total       INTEGER NOT NULL,        -- in paise or cents, never a decimal
  status      TEXT NOT NULL,           -- 'pending', 'paid', 'failed', 'refunded'
  created_at  TEXT NOT NULL
);
```

**Endpoint:**

```text
POST /orders
  receives: list of items, a unique request id
  returns:  order id, status
```

Two details matter here:

- **The user id is not in the list.** The server takes it from the **login** (the session or token). If the client could send any user id, anyone could place an order in someone else's name. For the same reason, the server looks up the **prices** itself.
- **The request id** is created by the app, once for each order. If the same id arrives twice, the server returns the first order again and does not create a second one.

**Rules and error cases (the part people forget):**

- What if an item is out of stock by the time the user pays?
- What if the payment fails? Is the order cancelled? Is the stock released?
- What if the same request arrives twice because the user clicked twice?
- What if the payment succeeds but the response is lost?
- How is a refund done?
- When does an email go out, and what if the email system is down?

These details are what separate a demo from a real application. They all belong to low-level design.

### What LLD answers

1. **What does the data look like?** (tables and fields)
2. **How do other parts talk to this one?** (endpoints and their inputs and outputs)
3. **How is the code organised?** (classes, functions, modules)
4. **What are the exact rules?** (the logic, including the edge cases)
5. **What can go wrong, and what happens then?** (errors, retries, rollbacks)

### Who does it, and when?

Engineers usually own the LLD. It is done after the HLD, one part at a time, just before or while that part is built. For a small feature it may be a short note or a few diagrams. For a larger one it can be a longer document that teammates review before coding.

### Why it matters

Most bugs and most outages come from details: a missing check, a rule nobody thought of, an error that was never handled. A good LLD finds those problems on paper, where they are cheap to fix. Money, stock counts and user data are exactly where careless details become expensive.

### Common mistakes

- **Starting with code and no plan.** You end up designing as you type, and the design shows it.
- **Designing only the happy path.** Think about failures first. They are the ones that hurt.
- **Ignoring the HLD.** A part that is built perfectly but does not fit the big picture still has to be redone.
- **Storing money as decimal numbers.** Rounding errors appear. Store the smallest unit as a whole number.

### Check yourself

Name three things that could go wrong in "place an order", and say what the design should do for each.

**Answer:** For example: (1) **The item is sold out by the time of payment.** Reserve the stock first, and say "sold out" before taking money. (2) **The payment fails.** Mark the order as `failed` and release the stock. (3) **The user clicks twice.** Use the request id to recognise the second request and return the first order.

## HLD versus LLD: what each one decides
HLD and LLD are two **levels of zoom** on the same system. HLD is the view from above that shows the big parts. LLD is the close-up of one part that shows how it works inside. A system needs both, in that order.

### Think of a map app

When you plan a trip, you first look at the **whole country**: which cities you will pass, and roughly how far each is. That is the high-level view. Then, when you reach a city, you zoom in to see the **streets**: which turn to take and where to park. That is the low-level view.

You would not plan your streets before you know your cities, and you cannot reach a city using only the country map. You need both views.

### Side by side

| | HLD (high-level design) | LLD (low-level design) |
| --- | --- | --- |
| **Level of detail** | The whole system | One component at a time |
| **Main picture** | Boxes and arrows | Tables, endpoints, classes, flows |
| **Question** | "What parts do we need, and how do they connect?" | "How exactly does this part work?" |
| **Decides** | Technology, database type, services, cache, queue, scaling plan | Schema, API shape, code structure, business rules, error handling |
| **Usually done by** | Architects, senior engineers | Engineers |
| **When** | First, before building | After HLD, just before or while building |
| **Cost of a mistake** | Very high, as it affects everything | Lower, as it affects one part |
| **Example** | "Orders and Payments are separate services." | "The orders table has these columns, and a duplicate request is ignored." |

### One feature, both levels

Take "a user places an order" in an online shop.

**HLD decisions:**
- Orders is its own service, separate from Payments.
- Orders are stored in a relational database, because correctness matters.
- After an order is placed, a **queue** sends the confirmation email in the background.
- A load balancer sits in front of the services, so more servers can be added.

**LLD decisions:**
- The `orders` table has these columns and these constraints.
- `POST /orders` accepts these fields and returns this response.
- If the payment fails, the order's status becomes `failed` and the stock is released.
- A duplicate click with the same request id is ignored.

If the HLD is wrong, for example everything is one service and one database that cannot grow, even perfect LLD will not save the product. If the HLD is right but the LLD is careless, the system will have the right shape but will lose orders or charge people twice.

### The levels overlap

Real projects do not always follow the order perfectly:

- Working through the LLD sometimes shows a problem in the HLD (for example, two services need much more communication than expected). Then the HLD is updated.
- A rough LLD helps estimate whether the HLD is realistic.

Treat the order as a guide, and expect to go back and forth.

### Where do technology choices go?

- **Which database to use** is an HLD choice. It shapes everything.
- **What tables and columns it has** is an LLD choice.
- **Whether to use a cache** is HLD. **What exactly is cached and for how long** is LLD.

A useful rule: if changing the choice would affect many parts of the system, it is probably HLD. If it affects only one part, it is probably LLD.

### Common mistakes

- **Mixing the levels in one diagram.** A page with servers on one side and column names on the other is hard to read. Keep each picture at one level.
- **Skipping HLD** because "the code will show the design". It rarely does.
- **Skipping LLD** because "we know what to do". The details are where the bugs live.
- **Believing one level is more important.** They are different jobs that depend on each other.

### Check yourself

Sort these into HLD or LLD: (a) choosing PostgreSQL over MongoDB, (b) deciding the length of the `email` column, (c) adding a load balancer, (d) deciding what the error message says when a card is declined.

**Answer:** (a) HLD, because it shapes the whole system. (b) LLD. (c) HLD. (d) LLD.

## Monolith architecture
A **monolith** is an application built and deployed as **one single unit**. The user interface logic, the business rules and the data access all live in one codebase and run as one program. It is the simplest architecture, and the natural starting point for most systems.

### Think of a single-shop store

Imagine a small shop where one owner takes orders, handles payment, manages stock and packs the boxes, all in one room. It is easy to run: everyone is in the same place, and nothing needs coordination. That works well for a small shop. The trouble starts only when the shop becomes very busy or very large.

### What it looks like

```text
   +--------------------------------------+
   |            One application           |
   |                                      |
   |   Users   Products   Orders  Payment |      -->   one database
   |   (all modules in the same program)  |
   +--------------------------------------+
```

A simple e-commerce app with a React frontend, a Node backend and a PostgreSQL database is a monolith. The backend contains the code for users, products, carts, orders and payments, and everything is deployed together.

### Why monoliths are good

- **Simple to build.** One codebase, one project to run.
- **Simple to deploy.** You ship one thing.
- **Simple to test and debug.** Everything runs in one place, so you can follow a request from start to end.
- **Fast calls between modules.** One part calls another as a normal function call, with no network in between.
- **Easy transactions.** With one database, you can update orders and stock together, so they never disagree.
- **Cheap to start.** Fewer moving parts and less to operate.

### Where monoliths struggle

- **Scaling is all-or-nothing.** If only the search part is busy, you still have to copy the whole application to add capacity.
- **One bug can bring down everything.** A crash in one module takes the whole program with it.
- **Big teams get in each other's way.** Many people changing the same codebase leads to conflicts and slow releases.
- **Hard to change technology.** The whole application usually uses one language and framework.
- **Slow growth of the codebase.** After years, it can become tangled and hard to understand.
- **A single point of failure.** If the one machine or the one database fails, the whole product is down.

### A monolith is not a bad word

A common mistake is to treat monoliths as old-fashioned. In reality, **many successful products started as a monolith, and many still are**. A well-organised monolith can serve a large number of users. You can also scale a monolith by running several copies behind a load balancer.

The better question is not "monolith or not?" but **"what is my real problem?"** If you have a small team and a young product, a monolith is usually the best choice. Splitting into services too early adds work (network calls, separate deployments, harder debugging) before you get any benefit.

### When to think about splitting

You might consider separating parts into **services** (see *Services* in *Building blocks of a large system*) when:

- one part needs to scale much more than the rest,
- different teams need to release independently,
- one part fails often and should not take down the others,
- different parts need very different technologies.

### A middle path: the modular monolith

A **modular monolith** is still one application, but it is organised into clear modules with strict boundaries between them (orders do not reach into the payments code directly). It keeps the simplicity of one deployment while making a future split much easier. For many teams, this is a good starting design.

### Common mistakes

- **Splitting too early.** Services solve problems you may not have yet.
- **A big ball of mud.** If a monolith has no structure, every change risks breaking something far away. Keep modules separated.
- **Ignoring the limits.** One server and one database will not last forever. Plan how you would scale before you need to.

### Check yourself

Your team has three developers and 500 users. Would you start with a monolith or with ten services? Give two reasons.

**Answer:** A monolith. Three people can build, deploy and debug one application much faster than ten, and 500 users are an easy load for it. Clear modules inside the monolith keep a later split possible.
