---
title: What is system design?
reviewed: 2026-12-30
reviewEveryMonths: 6
---

## What is system design?
**System design** is the planning of how the parts of a software system fit together, so that the whole thing keeps working when many people use it, when something breaks, and when it has to grow.

Writing code answers the question *"how do I make this feature work?"* System design answers a bigger one: *"how do all the parts of this product work together, and what happens when it becomes popular?"*

### Think of planning a city

A single house is easy to build. A city is different. Someone has to decide where the roads go, where the water comes from, how many hospitals are needed, and what happens when the population doubles.

A small app is like a house. An app such as Instagram, Zomato or a ticket-booking site is like a city. System design is the city planning.

### A familiar example: booking a movie ticket

You open an app, pick a seat, pay, and get a ticket. That is all you see. Behind the screen, many things must happen:

- The app must show the list of movies fast.
- Thousands of people may choose seats at the same moment.
- Two people must not get the same seat.
- Your payment must not be charged twice if the network drops.
- If one machine breaks, the app must keep working.

Each of these is a **design decision**. Somebody had to think about them before (or while) the app was built.

Take the seat as an example. If the app first *looks* whether the seat is free and then *books* it in a second step, two people can both see "free" at the same moment. So the check and the booking must be **one single step** in the database: "book seat A7, but only if it is still free". The first request wins, and the second one is told that the seat is gone. The app then holds the seat for a few minutes while the user pays, and frees it again if they do not.

### What system design decides

- **Which parts exist.** A database, a cache, a queue, a few services.
- **How they talk to each other.** Which part calls which, and in what order.
- **Where the data lives,** and how it is kept safe and correct.
- **How the system grows,** when ten users become ten million.
- **What happens on failure,** because machines, networks and disks do fail.

### The qualities a good system aims for

| Quality | In simple words |
| --- | --- |
| **Scalability** | It keeps working well when the number of users grows. |
| **Reliability** | It gives correct results and does not lose data. |
| **Availability** | It is up and answering when people need it. |
| **Performance** | It responds quickly (low *latency*) and handles many requests per second (high *throughput*). |
| **Security** | Only the right people can see and change the right things. |
| **Maintainability** | Developers can understand it and change it safely. |
| **Cost** | It does all this without costing more than it earns. |

You cannot maximise all of these at once. Making a system faster often makes it more expensive. Making it more consistent can make it slower. System design is mostly the art of **choosing the right trade-off** for your situation.

### Start simple, then grow

Good design does not mean using every fancy tool from day one. Most systems grow in steps, and each step solves a problem that has actually appeared:

```text
Step 1:  user  ->  one server  ->  one database          (works for a small app)

Step 2:  the pages are slow       ->  add a cache
Step 3:  one server is overloaded ->  add more servers behind a load balancer
Step 4:  the database is too busy ->  add copies of it, or split it into parts
Step 5:  something breaks         ->  add backups and monitoring
```

Adding a load balancer, a queue and five services to an app with 100 users is not clever. It is extra cost and extra things that can break. The skill is knowing **what the next problem will be and what solves it**.

### You already use system design every day

Every time you stream a video, send a WhatsApp message or pay with UPI, you use systems that were carefully designed. This roadmap shows you how such systems are built, one idea at a time.

### Common mistakes

- **Thinking system design means drawing boxes.** The boxes are only a picture of decisions. The real work is reasoning about *why* each box is there.
- **Using big-company tools for a small app.** Design for the problem you have, plus the next one you can see.
- **Forgetting failure.** A design that only works when nothing goes wrong is not finished.

### Check yourself

Name three things that could go wrong when 100,000 people try to buy tickets for the same concert at the same moment.

**Answer:** For example: two people get the same seat; the site becomes so slow that nobody can buy; the payment succeeds but the ticket is never created; people click twice and pay twice; or one overloaded part, such as the database, takes everything else down with it.

## Customer, architect and engineer
Every software product can be seen from three points of view: the **customer** who uses it, the **architect** who plans it, and the **engineer** who builds it. Understanding the difference helps you see what system design really is.

### Think of building a house

When a family builds a house, three kinds of people are involved:

- **The customer (the family).** They care about the result: enough rooms, a kitchen that works, no leaks. They do not care how thick the walls are.
- **The architect.** They plan the whole house before any wall is built: the floor map, how much load the beams carry, where the water pipes go, and whether another floor can be added later.
- **The engineer or builder.** They take the plan and actually build it, with workers, materials and a schedule, and they hand the finished house over.

Software works the same way.

### The three points of view in software

| | Customer | Architect | Engineer |
| --- | --- | --- | --- |
| **Question** | "Does it work for me?" | "How should the whole thing be shaped?" | "How do I build this part?" |
| **Cares about** | Booking a ticket quickly, a message arriving | Growth, failure, safety, cost | Code, database tables, APIs, bugs |
| **Sees** | The app screen | The big boxes and arrows | The details inside each box |
| **Related to** | The product | High-level design (HLD) | Low-level design (LLD) |

### An example: a food delivery app

- **The customer** opens the app, picks a dish, pays, and watches the rider on a map. They never think about servers.
- **The architect** decides that the app needs a separate part for orders, one for payments and one for live tracking. They decide how it will cope with the dinner rush, and what happens when the payment service is slow.
- **The engineer** writes the code for "place order": the database table, the API endpoint, the checks and the error messages.

The customer is happy only if the architect and the engineer both did good work. A beautiful design that is badly built fails, and so does great code inside a poor plan.

### What the architect worries about

In the house example, the architect thinks about load, stress, safety and room to grow. In software, the same thoughts become:

- **Load.** How many users and requests can the system handle?
- **Growth.** If users double next year, how will the design cope?
- **Safety.** What protects the data, and what happens when a part fails?
- **Cost.** Which choices will be affordable at scale?

These are exactly the topics of this roadmap.

### What the engineer worries about

- Does this feature do what it should, for every case?
- Is the code clear, tested and free of bugs?
- Does the database table hold the right fields?
- What should the error message say when payment fails?

### Do you have to pick one?

Not at all. In a small team, one person often wears all three hats. A solo developer is the architect on Monday, the engineer on Tuesday, and the customer who tests it on Wednesday.

A good engineer understands the architecture, so they build the right thing. A good architect understands the details, so the plan can really be built. And both stay close to the customer, because the customer is the reason the system exists.

### Common mistakes

- **Engineers who never look at the big picture.** They build each part well, but the parts do not fit.
- **Architects who never touch the details.** Their diagrams look nice, but cannot be built in practice.
- **Forgetting the customer.** Technology is only a means. The goal is a product that people can use.

### Check yourself

A customer complains that the app is slow only on the first day of a big sale. Is this mainly an architect's problem, an engineer's problem, or both? Explain.

**Answer:** Both. The architect must ask whether the design can handle the peak: can servers be added, and is the database the limit? The engineer must look inside the parts: is there a slow query or a missing index that only hurts under heavy load? The first step for both is to measure where the time goes.

## Why system design still matters in the AI era
AI tools can now write a lot of code quickly. What they cannot do for you is **decide what to build, check that their answer fits your situation, or take the blame when the system fails**. Those jobs are system design, and they matter more, not less.

### Think of a power tool

A power drill makes drilling holes much faster. But if you do not know where the holes should go, a faster drill just lets you make mistakes faster. AI coding tools are power tools. The plan is still yours.

### Writing code is getting cheaper. Good decisions are not.

When it takes minutes to produce a working app, the hard part moves somewhere else:

- Which database fits this kind of data?
- What happens when 100,000 users arrive instead of 100?
- Where should uploaded files be stored, and how do we check they are safe?
- What if the server crashes in the middle of a payment?

An AI tool will answer all of these if you ask. But it may answer with confidence even when the answer does not suit your case, or when it is simply wrong. To notice, you need your own understanding.

### What happens without the foundations

An app can look perfect on your laptop with five test users and still fail in real life. For example:

- It slows down badly when many people use it at once, because nobody planned for load.
- It stores uploaded files without checking them, so an attacker can upload something harmful.
- It has one database and no backup, so one failure loses everything.
- It works only because the tool is running. When something breaks, nobody knows how the pieces connect, so nobody can fix it.

None of these are coding mistakes. They are design mistakes, and they show up late and cost a lot.

### How to use AI as a learning partner

AI is an excellent mentor if you treat it well:

1. **Describe your real situation.** Say what your app does, which stack you use, and about how many users you expect. Generic questions get generic answers.
2. **Ask for trade-offs, not just answers.** "What are the options, and what does each cost me?" is better than "What should I use?".
3. **Ask it to explain simply.** If a term is new, say so and ask for an example from your own app.
4. **Check what it tells you.** Compare with official documentation, try it on a small test, and ask a second time in a different way. If it contradicts itself, investigate.
5. **Make the final decision yourself.** You are the one who knows the real needs, the budget and the risk.

A good habit: when the AI suggests a tool, ask yourself, *"What problem does this solve, and do I have that problem yet?"*

### Questions worth asking about any design

You can use this short list on your own ideas and on AI suggestions:

- What happens if this part fails?
- What happens when there are 10 times more users?
- Where is the data stored, and is it backed up?
- What is the slowest step, and can it be avoided?
- Who is allowed to do this, and how do we check?
- What will this cost when it is large?

### It is a journey, not a deadline

You do not need to learn everything at once, and you will make mistakes. Each project teaches you something, and each mistake makes your next decision better. Start with the basics in this roadmap, build small things, and add one idea at a time.

### Common mistakes

- **Trusting the first AI answer without checking it.**
- **Avoiding AI entirely.** It is a powerful teacher. The aim is to work *with* it.
- **Learning only theory, or only vibe coding.** You need both: theory to decide well, and practice to prove it works.
- **Adding complex tools because the AI suggested them.** Always connect a tool to a real problem you have.

### Check yourself

An AI tool tells you to add a message queue and five services to your app, which has 50 users. What question would you ask before agreeing?

**Answer:** "Which problem that I have **today** does this solve?" With 50 users, one application and one database are normally enough. If the AI names a real problem, such as slow emails that block the page, then solve that one, and leave the rest for later.
