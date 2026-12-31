---
title: 'Embeddings: meaning as numbers'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A guest asks "When can I come?" In your handbook, it says "Opening hours". Not one single word is the same! A normal search finds nothing. **Embeddings** search by *meaning*.

## Think of a map

On a map, Berlin and Potsdam lie close together, and Tokyo is far away. You can measure the distance, because each city has two numbers: latitude and longitude.

Imagine a map on which not cities but **sentences** lie. Sentences with a similar meaning lie close together. An embedding is the coordinates of a sentence on this map. Only that it does not have two numbers, but several hundred.

## Trying it out

There are special small models for this. This one runs on your own computer, and is free:

```bash
npm install @huggingface/transformers
```

```ts
// embed.ts
import { pipeline } from "@huggingface/transformers";

const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });

export async function embed(texts: string[]): Promise<number[][]> {
  const output = await model(texts, { pooling: "mean", normalize: true });
  return output.tolist() as number[][];
}

export function similarity(a: number[], b: number[]): number {
  return a.reduce((sum, value, i) => sum + value * b[i], 0);
}
```

At the first start, it downloads the model once (about 25 MB). After that, it works without internet.

```ts
// map.ts
import { embed, similarity } from "./embed.ts";

const question = "When can I come?";
const sentences = [
  "Our opening hours are from 8 to 18.",
  "We are closed on public holidays.",
  "A latte costs 3.50 euros.",
  "Our beans come from Ethiopia.",
];

const [q, ...rest] = await embed([question, ...sentences]);
console.log("Numbers per sentence:", q.length);
console.log("The first three:", q.slice(0, 3).map((n) => n.toFixed(3)));

const ranked = sentences
  .map((text, i) => ({ text, score: similarity(q, rest[i]) }))
  .sort((a, b) => b.score - a.score);
for (const { text, score } of ranked) console.log(score.toFixed(2), text);
```

```text
Numbers per sentence: 384
The first three: [ '-0.072', '-0.059', '-0.003' ]
0.37 Our opening hours are from 8 to 18.
0.21 We are closed on public holidays.
0.11 Our beans come from Ethiopia.
-0.02 A latte costs 3.50 euros.
```

These are real results. The opening hours are at the top, although no word is the same.

## How is it measured?

`similarity` multiplies the numbers in pairs and adds everything up. The result is called **cosine similarity**:

- near **1**: nearly the same meaning
- near **0**: nothing to do with each other

(The simple calculation works because `normalize: true` gives all the vectors the length 1.)

Such a list of numbers is also called a **vector**. You will meet this word everywhere.

## Do not trust the number itself

Is 0.4 good? It depends on the model! With one, 0.4 is an excellent hit, and with another one, it is nonsense. Only the **order** within the same model is reliable. If you need a limit, find it with your own examples.

## What embeddings cannot do

They compare *topics*, and not truth:

```ts
// traps.ts
import { embed, similarity } from "./embed.ts";

async function compare(a: string, b: string): Promise<void> {
  const [x, y] = await embed([a, b]);
  console.log(similarity(x, y).toFixed(2), "|", a, "|", b);
}

await compare("Dogs are allowed.", "Dogs are not allowed.");
await compare("Error code E-47", "Error code E-74");
await compare("How do I cancel?", "I want my money back.");
```

```text
0.88 | Dogs are allowed. | Dogs are not allowed.
0.84 | Error code E-47 | Error code E-74
0.44 | How do I cancel? | I want my money back.
```

- "Allowed" and "not allowed" are nearly the same for it. Both are about dogs. The model that writes the answer must read exactly here.
- Numbers and codes are hard to tell apart. For those, a normal word search is better. In *Better search*, you will combine both.

## Which model?

| | Local, such as `all-MiniLM-L6-v2` | From a provider, such as Voyage AI, OpenAI, Google |
| --- | --- | --- |
| Cost | Free | A little per million tokens |
| Data | Stay with you | Go to the provider |
| Quality | Fine for learning, mostly English | Better, many languages |

Anthropic has no embedding model of its own, and recommends Voyage AI, among others. You can mix without problems: embeddings from one provider, and answers from another.

**Important:** questions and documents must go through **the same** model. Each model has its own map. If you change it, you must calculate everything again.

## What else can you do with it?

- "Similar articles"
- Finding double entries: "Has somebody already reported this bug?"
- Sorting reviews into topics

## Common mistakes

- **Two different models for questions and documents.**
- **Taking a limit such as 0.8 from a blog article.**
- **Embedding a whole book as one vector.** Then everything is mixed up. First you must cut it. This is the next note.
- **An English model for German texts.** Look at which languages it has learned.

## Check yourself

1. What is an embedding?
2. Why does the search find "Opening hours" for "When can I come?"
3. What do you have to do if you change the embedding model?
4. Why are embeddings bad for error codes?

## Answers

1. A list of numbers that describes the meaning of a text, like coordinates on a map.
2. Both have a similar meaning, and so they lie close together.
3. Calculate all the documents again.
4. "E-47" and "E-74" look nearly the same to it. Here an exact word search is better.
