---
title: Watching it live
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Your assistant is online. Is it doing its job well? Normal monitoring says: "Everything is green, no errors." In the meantime, it is telling a guest that you are open on Christmas Day. With AI, you must look at different things.

## Think of the kitchen window

A good cook looks through the window into the dining room. Do the plates come back empty? Is somebody making a face? The oven thermometer alone does not tell them whether it tastes good.

## What do you write down?

For **each** call, one line:

```ts
// log.ts
import type Anthropic from "@anthropic-ai/sdk";
import { appendFile } from "node:fs/promises";
import { client, MODEL } from "./ai.ts";
import { costOf } from "./cost.ts";

type Context = { feature: string; promptVersion: string; conversationId: string };

export async function tracked(
  context: Context,
  params: Omit<Anthropic.MessageCreateParamsNonStreaming, "model">,
): Promise<Anthropic.Message> {
  const start = performance.now();
  const entry: Record<string, unknown> = { at: new Date().toISOString(), model: MODEL, ...context };
  try {
    const message = await client.messages.create({ ...params, model: MODEL });
    entry.stop = message.stop_reason;
    entry.inputTokens = message.usage.input_tokens;
    entry.outputTokens = message.usage.output_tokens;
    entry.cached = message.usage.cache_read_input_tokens ?? 0;
    entry.cost = costOf(message.usage);
    return message;
  } catch (error) {
    entry.error = (error as Error).name;
    throw error;
  } finally {
    entry.ms = Math.round(performance.now() - start);
    await appendFile("calls.jsonl", `${JSON.stringify(entry)}\n`).catch((error) => console.error("Log failed:", error));
  }
}
```

**From earlier notes, you need:** `cost.ts` (*Costs and prompt caching*).

- **`feature`** and **`promptVersion`**: so you can later say "Since version 7, it has become worse."
- **`conversationId`**: so you can find all the steps of one conversation again.
- **`finally`**: errors are written down too.
- If writing the log fails, the guest still gets their answer.

Here, there is **no** text of the conversation. If you save that too, all the rules from *Privacy and responsibility* apply.

And the evaluation:

```ts
// daily.ts
import { readFile, rm } from "node:fs/promises";
import { tracked } from "./log.ts";

type Entry = { feature: string; ms: number; cost?: number; stop?: string; error?: string };

await rm("calls.jsonl", { force: true });
for (const content of ["When are you open?", "Are dogs allowed?", "break please", "This one is refused"]) {
  await tracked(
    { feature: "chat", promptVersion: "chat-7", conversationId: "c-1" },
    { max_tokens: 16000, messages: [{ role: "user", content }] },
  ).catch(() => {});
}

const entries = (await readFile("calls.jsonl", "utf8")).trim().split("\n").map((line) => JSON.parse(line) as Entry);
const times = entries.map((entry) => entry.ms).sort((a, b) => a - b);
console.log({
  calls: entries.length,
  errors: entries.filter((entry) => entry.error).length,
  refused: entries.filter((entry) => entry.stop === "refusal").length,
  cutOff: entries.filter((entry) => entry.stop === "max_tokens").length,
  slowest5PercentUnderOneSecond: times[Math.ceil(times.length * 0.95) - 1] < 1000,
  costUnderOneCent: entries.reduce((sum, entry) => sum + (entry.cost ?? 0), 0) < 0.01,
});
```

```text
{
  calls: 4,
  errors: 1,
  refused: 1,
  cutOff: 0,
  slowest5PercentUnderOneSecond: true,
  costUnderOneCent: true
}
```

## Technically healthy is not the same as good

| Technical | Quality |
| --- | --- |
| Errors, time, cost | Is it right? |
| Cut off, refused | Does it help? |
| Easy to measure | Harder, but more important |

For quality, there are three sources:

**1. What people do.** More honest than any survey:

- Do they ask the same thing **again**, in other words? Then the answer was bad.
- Do they click on "Talk to a person"?
- Do they take over the draft unchanged, or do they rewrite it? How much?

**2. Thumbs up and down.** Useful, but few people click, and mostly the angry ones. Look at **each** thumbs down.

**3. Sample checks.** Take 50 random conversations a day, and let your judge from *Grading with a model* check them. And read 10 of them yourself each week.

## Following an agent

With an agent, one question can have ten steps. If something goes wrong, you need to see the whole way:

```text
Question: "Where is my order?"
 ├─ model            820 ms   $0.004   wants: find_order("mina@mail.com")
 ├─ find_order        35 ms            → no hits                     ← here!
 ├─ model            910 ms   $0.005   wants: find_order("Mina")
 ├─ find_order        31 ms            → error: "@" is missing
 └─ model          1,200 ms   $0.006   "I cannot find your order."
```

This is called a **trace**. You see at once: it is not the model, it is the search by name that is missing. There are finished tools for this. The common standard is **OpenTelemetry**, and many services for AI build on it.

## Alarms

Not for everything. Only if somebody really has to do something:

- The cost today is three times as high as normal.
- More than 5 % errors within 10 minutes.
- Suddenly many refused or cut-off answers.
- The daily quality falls below your limit.

## From everyday life back into the test set

This is the circle that makes good products better and better:

```text
real conversations → bad ones found → become test cases → improvement → live again
```

After half a year, your test set is worth more than your prompt. You can write the prompt anew in one day.

## The world changes

Even if you change nothing, it can get worse: people suddenly ask about the new product. The handbook is out of date. The provider replaces the model. So let your eval also run **regularly**, and not only after changes.

## Common mistakes

- **Only watching errors.** Wrong answers do not cause an error.
- **Saving everything and never looking at it.**
- **No version of the prompt in the log.**
- **Personal data in the logs, for ever.**

## Check yourself

1. Why is "no errors" not enough?
2. What tells you that an answer was bad, without anybody complaining?
3. What is a trace?
4. What do you do with a bad conversation that you find?

## Answers

1. A wrong answer looks technically exactly like a right one.
2. The person asks again, looks for a human, or rewrites the draft.
3. The list of all the steps of one request, with times, costs and results.
4. Make a test case out of it, and then improve the app.
