---
title: Answers with sources
reviewed: 2027-01-01
reviewEveryMonths: 6
---

The search has found the right pieces. Now the model writes the answer. It should use **only** these pieces, say where it got it from, and admit if the answer is not in there.

**From earlier notes, you need:** `embed.ts` (*Embeddings: meaning as numbers*); `handbook.md`, `split.ts` (*Splitting documents*); `store.ts` (*Vector search with PostgreSQL*).

## Think of a good journalist

They do not write "It is well known that …". They write "According to page 4 of the report …". And if they do not know something, they do not invent anything. You can check every sentence.

## The code

```ts
// answer.ts
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { client, MODEL } from "./ai.ts";
import { search, type Hit } from "./store.ts";

const Answer = z.object({
  quotes: z.array(z.object({
    document: z.number().int().describe("The number of the document"),
    text: z.string().describe("The exact words from this document, unchanged"),
  })).describe("The sentences that answer the question. Empty if there are none"),
  found: z.boolean().describe("true only if the documents really answer the question"),
  answer: z.string().describe("The answer in one to three sentences, only from the quotes"),
});

const system = `You answer questions from employees of the café Bean & Cup from the handbook.

- Use only the <documents>. Your general knowledge does not count here.
- If they do not answer the question, set "found" to false, and say in "answer" what is missing. Do not guess.
- If they answer only a part, answer this part, and say what is missing.
- Pay attention to exact numbers, and to words such as "not", "only" and "at least".`;

export type Result = { answer: string; found: boolean; sources: string[] };

function normal(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export async function answerQuestion(question: string): Promise<Result> {
  const hits = await search(question, 4);
  const documents = hits
    .map((hit, i) => `<document index="${i + 1}" heading="${hit.heading}">\n${hit.content}\n</document>`)
    .join("\n");

  const message = await client.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    output_config: { format: zodOutputFormat(Answer) },
    system,
    messages: [{ role: "user", content: `<documents>\n${documents}\n</documents>\n\nQuestion: ${question}` }],
  });
  if (message.stop_reason !== "end_turn" || !message.parsed_output) {
    throw new Error(`No usable result: ${message.stop_reason}`);
  }
  return check(message.parsed_output, hits);
}

function check(result: z.infer<typeof Answer>, hits: Hit[]): Result {
  if (!result.found) return { answer: result.answer, found: false, sources: [] };

  const real = result.quotes.filter((quote) => {
    const hit = hits[quote.document - 1];
    return hit !== undefined && normal(hit.content).includes(normal(quote.text));
  });
  if (real.length === 0) {
    return { answer: "I could not find a reliable answer in the handbook.", found: false, sources: [] };
  }
  const sources = [...new Set(real.map((quote) => {
    const hit = hits[quote.document - 1];
    return `${hit.source} › ${hit.heading}`;
  }))];
  return { answer: result.answer, found: true, sources };
}
```

```ts
// try-answer.ts
import { readFile } from "node:fs/promises";
import { answerQuestion } from "./answer.ts";
import { splitMarkdown } from "./split.ts";
import { db, saveDocument } from "./store.ts";

await saveDocument("handbook.md", splitMarkdown("handbook.md", await readFile("handbook.md", "utf8")));

for (const question of [
  "A guest wants 15 euros back. May I do that?",
  "How much do I earn on Sundays?",
  "Do we have a parking space?",
]) {
  console.log(`\n${question}`);
  console.log(await answerQuestion(question));
}
await db.close();
```

A possible output:

```text

A guest wants 15 euros back. May I do that?
{
  answer: 'Not on your own. You may refund up to 10 euros yourself. For 15 euros, please ask the shift manager.',
  found: true,
  sources: [ 'handbook.md › Complaints' ]
}

How much do I earn on Sundays?
{
  answer: 'The handbook says nothing about wages. It only says that tips are divided on Sundays.',
  found: false,
  sources: []
}

Do we have a parking space?
{
  answer: 'I could not find a reliable answer in the handbook.',
  found: false,
  sources: []
}
```

## Why does `quotes` come first?

The model writes from the front to the back. So first it must search for the right sentences, and only then write the answer. If it finds none, `quotes` stays empty. This makes it easier to say honestly: "It is not in there."

## The best part: checking the quotes with code

A model can invent a quote too. But whether these exact words are in the document, **your code** can check in a millisecond. That is what `check` does. In the third question above, the model "quoted" something that does not exist, and the program noticed.

This is one of the strongest protections against made-up answers. It costs nothing.

(It does not catch everything. A real quote can still be understood wrongly. For that, you need the group *Evaluation*.)

With Claude, there is also a ready-made function for this, called **citations**. It gives you the exact position in the text. But it cannot be combined with structured output.

## "I do not know" is a good answer

Many people see this as a failure. It is the opposite! An assistant that says "That is not in the handbook, please ask the shift manager" is trusted. One that invents something once is never trusted again.

And collect these questions. They show you **what is missing in your handbook**.

## Show the sources to the user

Make a link out of each source, directly to the right place. People click on it in the beginning. Later they trust it, and in important cases, they check.

## How many pieces?

3 to 8 are a good beginning. With too few, the right one may be missing. With too many, it gets expensive, and unimportant things distract from the important one. You find the right number by measuring.

## Common mistakes

- **No permission to say "I do not know".**
- **Showing sources that the model has simply claimed.** Check them.
- **All the found pieces as a source.** Only those that were really used.
- **Searching only with the last sentence in a chat.** "And on Sundays?" finds nothing. This is solved in the next note.

## Check yourself

1. Why does the model write down the quotes first?
2. How does your code check a quote?
3. Is "I do not know" a mistake?
4. What do you do with questions that cannot be answered?

## Answers

1. The answer then builds on real sentences, and it notices if there are none.
2. It looks whether exactly these words are in the document.
3. No, if the answer really is not in the documents.
4. Collect them. They show what is missing in the documents.
