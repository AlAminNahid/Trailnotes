---
title: Making it faster
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Five seconds feel like an eternity on a website. With AI, waiting is part of it. But you can do a lot so that it gets shorter, or at least *feels* shorter.

## Think of an old lift

People complained that the lift was too slow. A new one would have been expensive. Somebody hung a mirror next to it. The complaints stopped. The waiting time was the same, but people had something to do.

## Where does the time go?

```text
your code │ search │ network │  the model reads & thinks  │  the model writes, piece by piece
  20 ms       80        100            1,500 ms                      4,000 ms
```

First **measure**. There are two important numbers:

- **Time to the first word:** when does the user see something?
- **Total time:** when is it finished?

```ts
// timing.ts
import { client, MODEL } from "./ai.ts";

const start = performance.now();
let first = 0;
const stream = client.messages.stream({
  model: MODEL,
  max_tokens: 64000,
  output_config: { effort: "low" },
  messages: [{ role: "user", content: "Describe a flat white in three sentences." }],
});
stream.on("text", () => {
  first ||= performance.now() - start;
});
const message = await stream.finalMessage();
const total = performance.now() - start;
console.log(`First word: ${Math.round(first)} ms, finished: ${Math.round(total)} ms, ${message.usage.output_tokens} tokens`);
```

Start it five times, and look at the **slowest** one too. An average of 2 seconds is of no use to the person who waited for 20.

## What really makes it shorter

In this order:

1. **Do not ask at all.** Opening hours need no model. A fixed answer comes in one millisecond.
2. **Write less.** The model writes piece by piece. Half the text is half the time. This is often the biggest lever!
3. **Less effort.** `low` thinks less. Test whether the quality is still right.
4. **Prompt caching.** The model does not have to read the long beginning anew.
5. **At the same time, and not one after the other.** You need the search, the weather and the customer data? `Promise.all`.
6. **A smaller model.** Test this too.
7. **Fewer steps.** Each round of an agent costs seconds. One good tool is better than three small ones.

## What makes it feel shorter

- **Streaming.** From "I am waiting" to "I am reading".
- **Say what is happening:** "Searching in the handbook …", "Reading 3 places …". Honest, please. Do not invent any steps.
- **Show something useful at once:** the found sources are there after 100 ms, long before the answer.
- **Let people go away.** For something that takes a minute: "We will send you a message when it is ready."

## A race with a time limit

Sometimes a helper call is nice, but not worth waiting for. Then set a limit:

```ts
// with-limit.ts
export async function withLimit<T>(work: Promise<T>, milliseconds: number, otherwise: T): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const limit = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(otherwise), milliseconds);
  });
  try {
    return await Promise.race([work, limit]);
  } finally {
    clearTimeout(timer);
  }
}

const slow = (ms: number, value: string) => new Promise<string>((resolve) => setTimeout(() => resolve(value), ms));
console.log(await withLimit(slow(20, "tip of the day: try the flat white"), 100, "no tip"));
console.log(await withLimit(slow(300, "tip of the day: try the flat white"), 100, "no tip"));
```

```text
tip of the day: try the flat white
no tip
```

The page appears after 100 ms at the latest, with or without the tip. (The slow call goes on in the background. If it costs money, stop it with `abort()`.)

## Preparing in advance

What can be calculated **before** somebody asks?

- The summary of a product when it is *saved*, and not when it is opened.
- The answers to the ten most frequent questions, once a day.
- With the batch, this even costs only half.

## Fast, good, cheap

Usually, you only get two of them. Decide **for each feature** what is most important:

| Feature | Most important |
| --- | --- |
| Suggestions while typing | Fast |
| Chat with guests | Time to the first word |
| Analysing a contract | Good. Two minutes are fine |
| Sorting 10,000 reviews | Cheap |

## Common mistakes

- **Optimising without measuring.** Perhaps it is your database that is slow.
- **Only looking at the average.**
- **Three calls one after the other that do not need each other.**
- **An empty page while the model is thinking.**

## Check yourself

1. Which two times do you measure?
2. Why is a shorter answer so effective?
3. How do you make waiting more pleasant?
4. When do you use a time limit with a replacement?

## Answers

1. The time to the first word and the total time.
2. The model writes one piece after the other. Fewer pieces mean less time.
3. With streaming, honest messages about what is happening, and first results.
4. When an extra is nice, but not worth waiting for.
