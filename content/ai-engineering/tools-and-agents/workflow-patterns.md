---
title: Four workflow patterns
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A workflow is several calls with normal code in between. Four patterns come up again and again. If you know them, you can solve most tasks without an agent.

## Think of a kitchen team

One after the other, as on an assembly line. Or each guest to the right station. Or three cooks at the same time. Or one cooks and the other one tastes. These are exactly our four patterns.

## 1. The chain: one after the other

The result of one step goes into the next. In between, **your code checks**:

```ts
// chain.ts
import { ask } from "./ai.ts";

export async function writeNewsletter(facts: string): Promise<string> {
  const outline = await ask(
    `<facts>\n${facts}\n</facts>\n\nMake an outline for a short newsletter: exactly 3 lines, each beginning with "- ". Only from the facts.`,
  );
  const points = outline.split("\n").filter((line) => line.startsWith("- "));
  if (points.length !== 3) throw new Error(`The outline has ${points.length} points and not 3`);

  return ask(
    `<facts>\n${facts}\n</facts>\n<outline>\n${points.join("\n")}\n</outline>\n\nWrite the newsletter from this outline. At most 90 words. Only from the facts.`,
  );
}
```

**When?** If a task has clear stages. Each prompt stays small, and you stop early if something is wrong.

## 2. The router: to the right place

First sort, then to the specialist:

```ts
// router.ts
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { ask, client } from "./ai.ts";

const Kind = z.object({ kind: z.enum(["opening hours", "complaint", "other"]) });

const handlers: Record<z.infer<typeof Kind>["kind"], (text: string) => Promise<string>> = {
  "opening hours": async () => "We are open every day from 8 to 18.",
  complaint: (text) => ask(`<message>${text}</message>\n\nWrite an apology in two sentences, without promises.`),
  other: async () => "Thank you! Somebody from the team will get in touch.",
};

export async function reply(text: string): Promise<string> {
  const message = await client.messages.parse({
    model: "claude-haiku-5-5",
    max_tokens: 4000,
    output_config: { format: zodOutputFormat(Kind) },
    messages: [{ role: "user", content: `<message>${text}</message>\n\nWhat is this message about?` }],
  });
  const kind = message.stop_reason === "end_turn" ? message.parsed_output?.kind : undefined;
  return handlers[kind ?? "other"](text);
}
```

The nice thing: opening hours need **no** model for the answer at all. A fixed sentence is always right, costs nothing and is there immediately. For the sorting, a small, cheap model is enough here.

**When?** If there are different kinds of requests that need different treatment.

## 3. In parallel: at the same time

Two versions of it:

**Dividing:** ten documents, ten calls at the same time. That is just as good, and ten times as fast.

**Voting:** the same question three times, and the majority decides. Good for important yes-or-no questions:

```ts
// vote.ts
import { ask } from "./ai.ts";

export async function isDangerous(message: string): Promise<{ dangerous: boolean; votes: number }> {
  const answers = await Promise.all(
    Array.from({ length: 3 }, () =>
      ask(`<message>${message}</message>\n\nDoes this message report a danger to somebody's health? Answer only YES or NO.`),
    ),
  );
  const votes = answers.filter((answer) => answer.trim().toUpperCase().startsWith("YES")).length;
  return { dangerous: votes >= 1, votes };
}
```

Look at `votes >= 1`: here **one** voice is enough for an alarm. With a danger to health, a false alarm is better than a missed one. With other questions, you would take the majority, `votes >= 2`.

## 4. Writing and checking

One writes, and another one judges with a clear list. If something is wrong, it goes back:

```ts
// write-and-check.ts
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { ask, client, MODEL } from "./ai.ts";

const Review = z.object({
  problems: z.array(z.string()).describe("Concrete violations of the rules. Empty if everything is right"),
});

export async function writeCarefully(task: string, rules: string, maxRounds = 3): Promise<{ text: string; rounds: number; problems: string[] }> {
  let text = await ask(`${task}\n\n<rules>\n${rules}\n</rules>`);
  for (let round = 1; ; round++) {
    const review = await client.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      output_config: { format: zodOutputFormat(Review) },
      messages: [{ role: "user", content: `<text>\n${text}\n</text>\n<rules>\n${rules}\n</rules>\n\nCheck the text against each rule. Name only real violations, and no matters of taste.` }],
    });
    if (review.stop_reason !== "end_turn" || !review.parsed_output) throw new Error("The check failed");
    const { problems } = review.parsed_output;
    if (problems.length === 0 || round === maxRounds) return { text, rounds: round, problems };
    text = await ask(`${task}\n\n<rules>\n${rules}\n</rules>\n<draft>\n${text}\n</draft>\n<problems>\n${problems.join("\n")}\n</problems>\n\nRepair only these problems.`);
  }
}
```

**When?** If there are clear rules, and if a second round really makes it better. "Is it beautiful?" is not a clear rule.

Everything that *code* can check (length, forbidden words) belongs into the code and not to the model. You did that in the project *Product texts*.

## All four in one run

```ts
// try-patterns.ts
import { writeNewsletter } from "./chain.ts";
import { reply } from "./router.ts";
import { isDangerous } from "./vote.ts";
import { writeCarefully } from "./write-and-check.ts";

console.log("1.", await writeNewsletter("New oven. Croissants from Monday. Open from 7 o'clock."));
console.log("2.", await reply("When are you open on Sunday?"));
console.log("3.", await isDangerous("There was a piece of glass in my cake."));
console.log("4.", await writeCarefully("Write a sign for the door: closed on Monday.", "- Give the reason: a new oven.\n- Say when we open again: Tuesday."));
```

A possible output:

```text
1. We have a new oven! From Monday on, there will be fresh croissants. So that you can get them in time, we now open at 7 o'clock.
2. We are open every day from 8 to 18.
3. { dangerous: true, votes: 2 }
4. {
  text: 'Closed on Monday: our new oven is being fitted. We will be here for you again on Tuesday.',
  rounds: 2,
  problems: []
}
```

## Combining

The patterns are building bricks: first a router, behind it a chain, and at the end a check. But each additional call costs time and money, and is one more place where something can go wrong. **Remove everything that does not measurably help.**

## Common mistakes

- **A chain without checks in between.** A mistake at the front is passed on to the end.
- **Asking the same model in the same conversation "Is that good?"** It likes its own work. Take a fresh call that sees only the text and the rules.
- **Endless rounds of improvement.** After two or three, it usually does not get better.
- **Starting a hundred calls at once.** You remember the queue.

## Check yourself

1. What does your code do between two steps of a chain?
2. When do you take a router?
3. When is one voice out of three enough?
4. Why should a *fresh* call do the checking?

## Answers

1. It checks whether the intermediate result is usable, and otherwise stops.
2. If there are different kinds of requests that need different treatment.
3. If a missed case is much worse than a false alarm.
4. In the same conversation, the model tends to defend its own answer.
