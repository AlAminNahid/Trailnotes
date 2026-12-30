---
title: Testing a system
reviewed: 2026-12-30
reviewEveryMonths: 6
---

## Load testing
**Load testing** means sending your system a **realistic, expected amount of traffic** on purpose, before real users do, to see whether it stays fast and correct. The goal is to learn how much load it can handle comfortably.

### Think of a bridge inspection

Before a bridge opens, engineers drive trucks across it to check that it carries the traffic it was designed for. They do not wait for a rush hour to find out. A load test is the same for software: you bring the "rush hour" yourself, in a safe setting.

### Why do it

On your laptop, with five test users, everything feels fast. Real life differs:

- Hundreds of people use the app at the same moment.
- The database is shared, and queries queue up.
- Connection pools, caches and memory limits are hit.
- A slow step that took 20 ms alone takes 2 seconds under load.

You want to find these problems **before** a big sale, a launch or a viral post does.

### What you measure

| Measure | Meaning |
| --- | --- |
| **Response time (latency)** | How long a request takes. Look at percentiles, not only the average (see *Performance testing* below). |
| **Throughput** | Requests handled per second. |
| **Error rate** | Share of requests that fail or time out. |
| **Resource use** | CPU, memory, disk and network on the servers and the database. |
| **Concurrent users** | How many are active at the same time. |

### How a load test works

1. **Decide the goal.** For example: "100 requests per second for 10 minutes, with 95% of requests under 500 ms and under 1% errors."
2. **Pick the important journeys.** Home page, search, add to cart, checkout. Not every URL, just the ones that matter.
3. **Create virtual users.** A tool runs scripts that act like many users.
4. **Ramp up gradually,** hold at the target level, then ramp down.
5. **Watch the system** (dashboards, logs) while the test runs.
6. **Read the results,** find the bottleneck, fix it, and **test again**.

### A sample with k6

**k6** is a popular open-source load testing tool whose scripts are written in JavaScript. A script looks like this:

```js
import http from "k6/http";
import { check } from "k6";

export const options = {
  scenarios: {
    products: {
      executor: "ramping-arrival-rate",     // control how many requests START per second
      startRate: 10,
      timeUnit: "1s",
      preAllocatedVUs: 100,                 // virtual users that are ready to send them
      maxVUs: 300,
      stages: [
        { target: 100, duration: "2m" },    // ramp up to 100 requests per second
        { target: 100, duration: "10m" },   // hold for ten minutes
        { target: 0, duration: "1m" },      // ramp down
      ],
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<500"],   // 95% of requests must finish in under 500 ms
    http_req_failed: ["rate<0.01"],     // fewer than 1% may fail
  },
};

export default function () {
  const res = http.get("https://staging.example.com/products");
  check(res, { "status is 200": (r) => r.status === 200 });
}
```

This is the goal from step 1, written as code. The script sets the number of **requests per second**, and not only the number of virtual users. That matters: if you just start 100 virtual users, each one waits for its answer before it sends the next request. A slow server then receives *fewer* requests, and the test becomes easier exactly when it should be hard.

If the thresholds are not met, the test fails, which makes it easy to run in an automated pipeline. Other tools include Apache JMeter, Locust, Gatling and Artillery.

### What to learn from the results

- **The normal operating range.** At what load does response time start to climb?
- **The first bottleneck.** Usually the database, then connections, then CPU or memory on the app servers.
- **Whether scaling out helps.** If you double the servers, does throughput double? If not, the shared part (often the database) is the limit.
- **A capacity plan.** "We can handle about 400 requests per second on this setup", which lets you plan for sales or growth.

### Good practice

- **Use a test environment that matches production** in size and settings. Testing on a tiny machine proves little.
- **Test against your own systems, with permission.** Never aim a load test at a site you do not own.
- **Use realistic data and behaviour.** A test that requests one cached page over and over is too gentle.
- **Warm up first,** because caches and connections start empty.
- **Make sure the load generator is not the bottleneck.** The machine running the test needs enough power and network.
- **Test regularly,** not once. Code changes can slow things down.
- **Avoid running it on real production without care,** since it can hurt real users and real data.

### Common mistakes

- **Testing without a goal,** so nobody knows whether the result is good.
- **Looking only at average time.** Slow requests hide inside the average.
- **Ignoring the database,** where most load-related problems appear.
- **Testing once and never again.**
- **Confusing load testing with stress testing.** Load testing uses expected load. Stress testing goes beyond it (see *Stress testing* below).

### Check yourself

Your shop expects 2,000 visitors per minute during a sale. Write down a goal for a load test, including the load, the response time and the error rate you would accept.

**Answer:** For example: "2,000 visitors per minute, each loading about 5 pages, is 10,000 requests per minute, or about 170 per second. We test with **200 requests per second for 15 minutes**. 95% of them finish in under 500 ms, and fewer than 1% fail." Your numbers may be different. What matters is that load, time and error rate are all there.

## Stress testing
**Stress testing** pushes a system **beyond its normal limits**, on purpose, to find the point where it breaks, to see **how** it breaks, and to check that it recovers properly afterwards.

### Think of testing a rope

A load test asks: "Can this rope carry the 50 kg it is meant to carry?" A stress test keeps adding weight until the rope snaps, and then asks: "How much did it take? Did it snap suddenly or stretch first? Is the rope's fastening still safe?"

You do not want to be surprised by the breaking point in production.

### Load test or stress test?

| | Load testing | Stress testing |
| --- | --- | --- |
| **Question** | "Does it work at the expected load?" | "What happens past the limit?" |
| **Traffic** | Realistic, expected, and peak | Beyond capacity, until failure |
| **Goal** | Confirm it meets targets | Find the breaking point, and test failure and recovery |

### Why overload is a cliff

Under normal load, a system keeps up and response times stay flat. Once requests arrive **faster than it can serve them**, a queue forms, and the wait grows without limit. This small simulation shows it. The server can handle 100 requests per second, and we feed it different rates for 10 seconds:

```js
const capacity = 100;                         // the server can finish 100 requests per second

for (const arrivalRate of [50, 90, 100, 110, 150]) {
  let backlog = 0;                            // requests waiting in the queue
  for (let second = 1; second <= 10; second++) {
    backlog = Math.max(0, backlog + arrivalRate - capacity);
  }
  const wait = backlog / capacity;            // how long the newest request has to wait
  console.log(`${arrivalRate} req/s -> backlog ${backlog}, wait ${wait.toFixed(1)} s`);
}
```

It prints:

```text
50 req/s -> backlog 0, wait 0.0 s
90 req/s -> backlog 0, wait 0.0 s
100 req/s -> backlog 0, wait 0.0 s
110 req/s -> backlog 100, wait 1.0 s
150 req/s -> backlog 500, wait 5.0 s
```

At 110, just 10% over capacity, a backlog builds and keeps growing for as long as the overload lasts. In real systems, a long queue also makes clients time out and retry, which adds even more load. This is why overload tends to be sudden and severe, not gradual.

**The waiting starts earlier than this model shows.** It assumes that requests arrive perfectly evenly. Real requests come in bursts: three at once, and then none for a moment. So people wait even below 100%, and the wait rises steeply near the limit. For one server that needs 10 ms per request on average, with random arrivals:

| How busy the server is | Average time in the queue |
| --- | --- |
| 50% | about 10 ms |
| 80% | about 40 ms |
| 90% | about 90 ms |
| 95% | about 190 ms |
| 99% | about 1 second |

This is why experienced teams do not plan to run at 99%. They keep **spare room**, for example by adding servers when the machines are about 60% to 70% busy.

### Kinds of stress tests

- **Ramp to failure.** Keep increasing traffic until errors or response times become unacceptable. This finds the **breaking point**.
- **Spike test.** Jump suddenly from low to very high traffic and back, like a flash sale or a viral post. Tests how well the system (and auto-scaling) copes with sudden change.
- **Soak (endurance) test.** Run a heavy but sustainable load for hours or days. This finds slow problems such as **memory leaks**, growing log files and exhausted connections.
- **Resource-limit tests.** Fill the disk, use up memory, or cut a dependency, and see what happens.

### What you look for

1. **The breaking point.** At what load does it fail, and what fails first?
2. **How it fails.** A good system **degrades gracefully**: it slows down, sheds some load, or turns off non-essential features. A bad one crashes, corrupts data, or takes everything with it.
3. **Whether it recovers.** When the load drops, does the system return to normal by itself, or does it need a manual restart?
4. **Whether data stays correct.** Overload must never mean lost orders or double charges.
5. **Whether alarms fire.** Your monitoring should notice before the customers do.

### What it leads to

Findings from stress tests turn into protections:

- **Rate limiting,** to reject excess requests early instead of collapsing.
- **Timeouts and retries with back-off,** so failures do not pile up.
- **Queues,** to smooth out spikes.
- **Auto-scaling rules,** set from real numbers.
- **Circuit breakers,** which stop calling a failing service for a while.
- **Capacity planning,** knowing how much headroom you really have.

### Good practice

- Run it in a **test environment**, not production, and never against systems you do not own.
- Make sure you can **observe** the system during the test (dashboards, logs).
- Have a **clear stop condition**, so the test does not damage shared resources.
- **Fix, then repeat.** The first break is rarely the last.

### Common mistakes

- **Only testing the expected load,** and discovering the real limit during a real emergency.
- **Ignoring recovery.** A system that crashes and never comes back is worse than one that slows down.
- **Not testing dependencies.** The database, cache and third-party services can fail too.
- **Stopping at the first failure** instead of studying how and why it failed.

### Check yourself

A server needs 10 ms per request. Why do people already wait clearly longer when it is 95% busy, and why is 110% so much worse?

**Answer:** Requests come in bursts. At 95% there is almost no free time to catch up after a burst, so a queue forms again and again. But it does empty. At 110%, more work arrives than the server can **ever** finish, so the queue never empties, and the wait grows for as long as the overload lasts.

## Performance testing
**Performance testing** is the umbrella term for checking **how fast, how scalable and how stable** a system is. Load testing and stress testing are two kinds of performance test. The aim is to measure speed with numbers, so decisions are based on facts and not on feelings.

### Think of a car check

A car is checked for several things: top speed, fuel use, how it behaves when fully loaded, how it handles a long journey, and how quickly it brakes. Each test answers a different question. Performance testing does the same for software.

### What it measures

- **Speed (latency).** How long does one request take?
- **Capacity (throughput).** How many requests per second can the system handle?
- **Scalability.** If we add resources, does capacity grow in proportion?
- **Stability.** Does it stay healthy over a long time, and under pressure?
- **Resource use.** How much CPU, memory, disk and network does it consume?

### The family of performance tests

| Test | Question it answers |
| --- | --- |
| **Baseline / benchmark** | How fast is it today, with no extra load? |
| **Load test** | Does it meet targets at the expected load? |
| **Stress test** | Where does it break, and how? |
| **Spike test** | Can it handle a sudden jump in traffic? |
| **Soak (endurance) test** | Does it stay healthy over many hours? |
| **Scalability test** | Does doubling the servers double the capacity? |

### Averages hide the pain: use percentiles

The most common mistake in reading performance numbers is to trust the **average**. Suppose 100 requests take these times in milliseconds: 95 of them take 100 ms, and 5 take 4,000 ms (a slow database call, say).

```js
const times = [...Array(95).fill(100), ...Array(5).fill(4000)];   // milliseconds

const average = times.reduce((a, b) => a + b, 0) / times.length;

const sorted = [...times].sort((a, b) => a - b);
const percentile = (p) => sorted[Math.ceil((p / 100) * sorted.length) - 1];

console.log("average:", average, "ms");        // 295 ms
console.log("p50 (median):", percentile(50), "ms");   // 100 ms
console.log("p95:", percentile(95), "ms");     // 100 ms
console.log("p99:", percentile(99), "ms");     // 4000 ms
```

It prints an average of 295 ms and a median of 100 ms, yet the p99 is 4,000 ms. The average looks acceptable, but **1 in 20 users waits 40 times longer** than the rest, and a user who makes many requests will probably meet one.

So report **percentiles**:

- **p50 (median):** half of requests are faster than this.
- **p95:** 95% are faster than this. Only 5% are slower.
- **p99:** 99% are faster than this. This is the "tail", where the worst experiences live.

Good targets look like "p95 under 300 ms", not "average under 300 ms".

### Backend and frontend performance

- **Backend:** how fast your servers, databases and APIs respond. This roadmap focuses on it.
- **Frontend:** how fast the page feels for the user. Page load time, how soon content appears, and how quickly the page responds to clicks. Both matter, and the user feels the sum of them.

### Finding why it is slow: profiling

A test tells you **that** something is slow. To find out **why**, you look inside:

- **Profilers** show which functions use the most time.
- **Query analysis** (such as `EXPLAIN`) shows which database queries are slow, and whether an index is missing.
- **Tracing** follows one request across services to see where the time goes.
- **Monitoring** shows CPU, memory and queue lengths over time.

### A simple process

1. **Set goals** (for example, p95 under 300 ms at 200 requests per second).
2. **Measure a baseline** before changing anything.
3. **Test** under realistic conditions.
4. **Find the bottleneck** with profiling and monitoring.
5. **Fix one thing** at a time.
6. **Test again** and compare with the baseline.
7. **Repeat in CI or regularly,** so slowdowns are caught early (performance regression).

### Common mistakes

- **Trusting averages.** Use p95 and p99.
- **Optimising before measuring.** You may speed up something that was never the problem.
- **Changing many things at once,** so you cannot tell which change helped.
- **Testing on an unrealistic setup** (tiny data, empty caches, a very different machine).
- **Chasing numbers nobody needs.** Pick targets that matter to users and the business.

### Check yourself

Your dashboard says "average response time: 200 ms", but users complain that the site is slow. What number would you look at next, and why?

**Answer:** The **p95 and p99**. An average hides the slow requests: most can be very fast while 5% take several seconds. The percentiles show what the unhappy users really experience.

## Security testing
**Security testing** means checking your own system for weaknesses **before an attacker finds them**: looking for ways that data could be stolen, changed or made unavailable, and fixing them first.

### Think of testing your own locks

Before going on holiday, you check that every window is shut, every door is locked and no spare key is under the mat. You think like a burglar for a few minutes, so that a real one has less to find. Security testing is that habit applied to software.

> **Only test systems you own or have written permission to test.** Probing someone else's system is illegal in most places, even if you mean no harm.

### Why it matters

Attackers do not need to be clever to succeed. Most break-ins use **well-known mistakes**: an outdated library, a forgotten password, a form that trusts what users type. These are exactly the things a regular security test can find.

### Common kinds of security testing

| Kind | What it does |
| --- | --- |
| **Vulnerability scanning** | An automated tool checks your servers and apps for known weaknesses and missing updates. |
| **Dependency scanning** | Checks the libraries you use against lists of known vulnerable versions. |
| **Static analysis (SAST)** | Reads your source code looking for risky patterns, without running it. |
| **Dynamic testing (DAST)** | Tests the *running* app from outside, like an attacker would, by sending unusual input. |
| **Secrets scanning** | Looks for passwords and API keys accidentally committed to code. |
| **Penetration testing** | Skilled people try to break into your system, then report what they found. |
| **Configuration review** | Checks open ports, permissions, cloud settings and encryption. |
| **Fuzzing** | Sends large amounts of random or malformed input to find crashes and unexpected behaviour. |

### What gets tested

A well-known list, the **OWASP Top 10**, names the most important web application risks. It is updated every few years, and the current edition is from 2025. Examples from it:

- **Broken access control.** A user can see or change data that belongs to someone else (for example, by changing an id in the URL).
- **Injection.** User input is treated as a command, such as in SQL injection.
- **Authentication failures.** Easy passwords, no limit on login attempts, badly handled sessions.
- **Cryptographic failures.** Data sent or stored without good encryption.
- **Software supply chain failures.** Old libraries with known holes, or a library or build tool that an attacker has changed.
- **Security misconfiguration.** Default passwords, open admin pages, publicly readable storage.
- **Mishandling of exceptional conditions.** Errors that are handled badly, for example an app that lets everybody in when its login check fails.

Unsafe file uploads are not a point of their own on that list, but test them as well (see *Safe file uploads* in *Security basics*).

### Example: how an injection flaw looks

A login query built by gluing text together is dangerous:

```js
const name = "x' OR '1'='1";                  // what a hostile user might type
const unsafe = "SELECT * FROM users WHERE name = '" + name + "'";
console.log(unsafe);
```

It prints:

```text
SELECT * FROM users WHERE name = 'x' OR '1'='1'
```

The condition `'1'='1'` is always true, so this query would return **every user**. The input changed the meaning of the query. We can check against a real database:

```sql
CREATE TABLE users (id INTEGER, name TEXT);
INSERT INTO users VALUES (1, 'asha'), (2, 'ravi'), (3, 'meera');

SELECT * FROM users WHERE name = 'x' OR '1'='1';
-- returns all three rows
```

The fix is to **never build queries from raw input**. Use a *parameterised query*, where the database receives the query and the value separately and treats the value only as data:

```text
SELECT * FROM users WHERE name = ?      -- the value is passed separately and cannot change the query
```

A security test that sends strange input like this to each form and URL is how such flaws are found.

### When to test

- **Throughout development,** by running automated scans and dependency checks in your build pipeline.
- **Before launch,** with a deeper review or a penetration test for important systems.
- **Regularly after launch,** because new weaknesses are discovered in old software all the time, and your own code keeps changing.
- **After incidents,** to check the fix really closed the hole.

### What to do with findings

1. **Rank them** by how easy they are to exploit and how bad the damage would be.
2. **Fix the serious ones first.**
3. **Re-test** to confirm the fix.
4. **Learn the pattern,** so the same mistake is not repeated elsewhere.

### Common mistakes

- **Testing only at the end.** Cheap to fix early, costly to fix at launch.
- **Relying on one tool.** Scanners find known problems, but not logic flaws such as "user A can open user B's invoice".
- **Ignoring the updates.** Most breaches use a flaw that already had a fix.
- **Committing secrets** in code, then leaving them in the history.
- **Treating security as someone else's job.** Everyone who writes or deploys code is part of it.

### Check yourself

A page shows an order at `/orders/1042`. You change the URL to `/orders/1043` and see someone else's order. What kind of weakness is this, and what should the server check?

**Answer:** **Broken access control.** The server checks only that you are logged in, and not that the order is yours. For every request, it must check that the order belongs to the logged-in user, and otherwise answer "not found" or "forbidden". Hiding the link or using random ids is not enough.
