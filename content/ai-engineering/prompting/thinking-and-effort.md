---
title: Thinking and effort
reviewed: 2027-01-01
reviewEveryMonths: 3
---

Newer models can think before they answer. This makes them better at difficult tasks, but also slower and more expensive. With one setting, you decide how much effort they put in.

## Think of an exam

"What is 2 + 2?" You answer at once. "Plan a wedding for 80 people." You take a sheet of paper and make notes. Nobody makes notes for 2 + 2, and nobody plans a wedding in their head. A good student decides themselves which one is needed.

## What happens when it thinks?

The model writes notes for itself before the real answer. Each note is a basis for the next step. You already know: a model writes one piece after the other. If it must write the solution at once, it has to guess. If it may write down the way first, it gets there.

With the current Claude models, thinking is **switched on**, and the model decides itself how much is necessary.

## The setting: `effort`

```ts
// effort.ts
import { client, MODEL, textOf } from "./ai.ts";

const puzzle = `Three baristas share the tips: 47 euros.
Mina worked 3 hours, Ali 5 hours, Sara 2 hours.
Everybody gets full euros. The rest goes into the coffee fund.
Who gets how much, and how much goes into the fund?`;

for (const effort of ["low", "high"] as const) {
  const start = performance.now();
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort },
    messages: [{ role: "user", content: puzzle }],
  });
  const seconds = ((performance.now() - start) / 1000).toFixed(1);
  console.log(`--- ${effort}: ${seconds} s, ${message.usage.output_tokens} tokens`);
  console.log(textOf(message));
}
```

Start it, and compare the time, the tokens and the answers. (The right solution: 14, 23 and 9 euros, and 1 euro for the fund.)

| Effort | For what? |
| --- | --- |
| `low` | Simple and frequent: sorting, short answers, chat |
| `medium` | A good beginning for nearly everything |
| `high` | Difficult: programming, analysis, planning |
| `xhigh`, `max` | Only if you have **measured** that it helps |

`medium` is the default for Opus 5.6. Other models have other defaults. So write it down explicitly.

## What does it cost?

Thinking is **output**. You pay for it, even if you do not see it. A short answer of 50 tokens can have 2,000 tokens of thinking before it. So `max_tokens` must have enough room for both.

## Can you see the thoughts?

You can ask for a summary:

```ts
thinking: { type: "adaptive", display: "summarized" },
```

Then the answer also contains blocks of the type `thinking`. This is good for developing: you see where it goes wrong. But do not treat it as an exact protocol. It is a summary.

## "Think step by step"

In older tutorials, you find this sentence as a miracle cure. With models that think by themselves, you usually no longer need it. What still helps:

- **Say what matters:** "Pay attention to whether the numbers add up."
- **Let it check:** "Check at the end whether the sum is 47."
- **Do not prescribe every step.** Often it finds a better way than yours.

## How do you find the right level?

1. Take 20 examples.
2. Begin with `medium`.
3. Try `low`. Is it still good enough? Then stay there. It is faster and cheaper.
4. Only if `medium` makes mistakes, try `high`.

Do this for **each task** in your product separately. Sorting emails needs `low`, and the difficult analysis needs `high`.

## Common mistakes

- **Setting everything to `max`, to be safe.** It becomes slow and expensive, and often no better.
- **A `max_tokens` that is too small.** The thinking uses it up, and there is no answer.
- **Expecting better facts from more thinking.** Thinking helps with *reasoning*. If it does not know your price list, it does not help to think longer.
- **Copying `budget_tokens` from an old tutorial.** With new models, this gives an error.

## Check yourself

1. Why does thinking help with difficult tasks?
2. Do you pay for thinking?
3. Which level do you begin with?
4. Does more thinking help if the model does not know your prices?

## Answers

1. The model writes down intermediate steps and can build on them.
2. Yes, as output.
3. With `medium`, and then you test whether `low` is enough.
4. No. For that it needs the facts and not more time.
