---
title: Costs and prompt caching
reviewed: 2027-01-01
reviewEveryMonths: 3
---

A test costs cents. With a thousand users, it is suddenly hundreds of euros. If you know where the money goes, you can often save more than half without losing quality.

## Think of a taxi with a taximeter

If you do not look at the taximeter, you are surprised at the end. If you watch it, you notice that the driver always waits with the engine running. Look first, then save.

## Measuring

Each answer tells you what it has used:

```ts
// cost.ts
import type Anthropic from "@anthropic-ai/sdk";

const PRICES = { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 };

export function costOf(usage: Anthropic.Usage): number {
  const dollars =
    usage.input_tokens * PRICES.input +
    usage.output_tokens * PRICES.output +
    (usage.cache_creation_input_tokens ?? 0) * PRICES.cacheWrite +
    (usage.cache_read_input_tokens ?? 0) * PRICES.cacheRead;
  return dollars / 1_000_000;
}
```

(Prices for Opus 5.6 in January 2027, in dollars per million tokens. Please check the current ones.)

Save this number with each request: which feature, which user, which model. After a week, you see what is really expensive.

## Where does the money go?

A typical chat request:

```text
System prompt with the café rules     3,000 tokens    ← always the same!
History                               2,000 tokens    ← mostly the same!
New question                             50 tokens
Answer                                  200 tokens
```

You pay for 5,000 tokens that the provider already saw one minute ago.

## Prompt caching: do not read the same thing twice

With one line, the provider remembers the beginning of your request:

```ts
// cached.ts
import { client, MODEL } from "./ai.ts";
import { costOf } from "./cost.ts";

const handbook = Array.from({ length: 200 }, (_, i) => `Rule ${i + 1}: Clean machine ${i + 1} every evening.`).join("\n");

for (const question of ["How often do I clean machine 7?", "And machine 12?"]) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: [{ type: "text", text: `You know this handbook:\n${handbook}`, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: question }],
  });
  const { input_tokens, cache_creation_input_tokens, cache_read_input_tokens } = message.usage;
  console.log({ new: input_tokens, written: cache_creation_input_tokens, read: cache_read_input_tokens });
  console.log(`$${costOf(message.usage).toFixed(5)}`);
}
```

The numbers look something like this:

```text
{ new: 98, written: 2102, read: 0 }
$0.01120
{ new: 94, written: 0, read: 2102 }
$0.00110
```

- **First time:** the handbook is written into the cache. That costs 25 percent *more* than normal.
- **Second time:** it is read from the cache. With Opus 5.6, that costs only **5 percent** of the normal price.

It is also faster. The cache lasts for 5 minutes, and each use extends it.

For a chat, it is even easier. Put `cache_control: { type: "ephemeral" }` at the very top of the request, next to `model`. Then the provider remembers the history up to the last message.

## The one rule: the beginning must be exactly the same

The cache compares from the **front**, letter by letter. At the first difference, it is over. Everything behind it is read anew.

```text
[System prompt][History][Question]
 ──── the same ────────  ← new        Good!

[Today is 5 January, 10:42][System prompt][History][Question]
 ← different each minute              Everything new. Bad!
```

So: **what never changes goes to the front, and what changes goes to the back.** Date, name of the user and question belong at the end.

If `cache_read_input_tokens` always stays 0, something at the front is changing. Or the text is too short: with Opus 5.6, it needs at least 512 tokens.

## Batch: half price for those who can wait

You want to sort 10,000 old reviews. Nobody is waiting for it. Then hand them in as a **batch**:

```ts
// batch.ts
import { client, MODEL } from "./ai.ts";

export async function startBatch(reviews: { id: string; text: string }[]): Promise<string> {
  const batch = await client.messages.batches.create({
    requests: reviews.map((review) => ({
      custom_id: review.id,
      params: {
        model: MODEL,
        max_tokens: 16000,
        messages: [{ role: "user", content: `Positive or negative? One word.\n\n<review>${review.text}</review>` }],
      },
    })),
  });
  return batch.id;
}
```

It is often ready within an hour, and at the latest after 24. Everything costs **half**. You fetch the results later with the id. Careful: they do not come in the same order. So look at the `custom_id`.

## The list, in the right order

1. **Send less.** Only what is needed for this task.
2. **Caching.** Does not change the quality at all.
3. **Batch** for everything that has time.
4. **Shorter answers.** Output is the most expensive part.
5. **Less effort.** Test it with your examples.
6. **A smaller model.** Test this too.

The first three cost you nothing in quality. Begin there.

## An emergency brake

- A **monthly limit** in the Console of the provider.
- A **limit per user** in your app.
- An **alarm** if today is three times as expensive as yesterday.

An endless loop in your code can cost a lot in one night. This really happens.

## Common mistakes

- **The time in the system prompt.** The cache never works.
- **Not measuring and guessing.**
- **Saving first on the model** and not on the unnecessary tokens.
- **Calculating the price per request and not per finished task.**

## Check yourself

1. What does the cache compare?
2. Where does today's date belong?
3. When do you use a batch?
4. What do you try before you take a smaller model?

## Answers

1. The beginning of the request, exactly, from the front.
2. At the end, in the message, so that the front always stays the same.
3. If nobody is waiting for the answer.
4. Sending less, caching, batches, shorter answers and less effort.
