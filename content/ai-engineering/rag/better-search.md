---
title: Better search
reviewed: 2027-01-01
reviewEveryMonths: 6
---

The simple search works surprisingly well. But some questions it gets wrong again and again. Here are the four most frequent reasons, with the remedy for each.

**From earlier notes, you need:** `embed.ts` (*Embeddings: meaning as numbers*); `handbook.md`, `split.ts` (*Splitting documents*); `store.ts` (*Vector search with PostgreSQL*).

## Think of a treasure hunt with two helpers

One of them understands what you *mean*, but is bad at remembering numbers. The other one takes every word literally, but finds "E-47" at once. Send both.

## Problem 1: codes, names, numbers

"What does E-47 mean?" You have seen that embeddings can hardly tell E-47 from E-74. Here an old-fashioned **word search** is better. PostgreSQL has one built in, *full-text search*. We let both search, and combine the two lists:

```ts
// hybrid.ts
import { embed } from "./embed.ts";
import { db, type Hit } from "./store.ts";

export async function hybridSearch(question: string, count = 3): Promise<Hit[]> {
  const [vector] = await embed([question]);
  const { rows } = await db.query<Hit>(
    `WITH by_meaning AS (
       SELECT id, row_number() OVER (ORDER BY embedding <=> $1) AS place
       FROM chunks
       ORDER BY place
       LIMIT 20
     ),
     words AS (
       SELECT id, unnest(tsvector_to_array(to_tsvector('english', heading || ' ' || content))) AS word
       FROM chunks
     ),
     weights AS (
       SELECT word, ln((SELECT count(*) FROM chunks)::float / count(*)) AS weight
       FROM words
       WHERE word = ANY(tsvector_to_array(to_tsvector('english', $2)))
       GROUP BY word
     ),
     by_words AS (
       SELECT id, row_number() OVER (ORDER BY sum(weight) DESC, id) AS place
       FROM words
       JOIN weights USING (word)
       GROUP BY id
       ORDER BY place
       LIMIT 20
     )
     SELECT c.id, c.source, c.heading, c.content,
            (COALESCE(1.0 / (60 + m.place), 0) + COALESCE(1.0 / (60 + w.place), 0))::float AS similarity
     FROM chunks c
     LEFT JOIN by_meaning m ON m.id = c.id
     LEFT JOIN by_words w   ON w.id = c.id
     WHERE m.id IS NOT NULL OR w.id IS NOT NULL
     ORDER BY similarity DESC, c.id
     LIMIT $3`,
    [JSON.stringify(vector), question, count],
  );
  return rows;
}
```

This looks big, but it is only four steps:

1. **`by_meaning`**: the 20 best by vector, with their place: 1, 2, 3 …
2. **`weights`**: how important is each word of the question? A word that is in *every* piece says nothing. A word that is in only **one** piece, such as `E-47`, says a lot. `ln(all pieces / pieces with this word)` calculates exactly this.
3. **`by_words`**: the 20 best by the sum of these weights, with their place too.
4. **Combine:** each place gives points, `1 / (60 + place)`. Whoever is near the top in *both* lists wins.

This trick with the places is called **reciprocal rank fusion** (RRF). It is so popular because you do not have to compare the two kinds of points with each other. "0.43 similarity" and "0.09 word points" cannot be added up. Places can.

The idea from step 2, "rare words count more", is behind nearly every search engine. There, it is called **BM25**. PostgreSQL's own word ranking does not do this. That is why we calculate it ourselves. `to_tsvector` cuts a text into words and removes endings and filler words.

(Here all the pieces are cut into words anew with each search. For a few thousand pieces, that is fine. With more, you store the words in a column of their own, or take an extension for BM25.)

```ts
// compare-search.ts
import { readFile } from "node:fs/promises";
import { hybridSearch } from "./hybrid.ts";
import { splitMarkdown } from "./split.ts";
import { db, saveDocument, search } from "./store.ts";

const extra = [
  "Fridge", "Dishwasher", "Oven", "Grinder", "Till",
].map((heading, i) => ({
  source: "devices.md",
  heading,
  content: `If the display shows error E-${50 + i}, switch the device off, wait for a minute, and switch it on again.`,
}));
await saveDocument("handbook.md", splitMarkdown("handbook.md", await readFile("handbook.md", "utf8")));
await saveDocument("devices.md", extra);

for (const question of ["The display shows E-47", "How much time off do I get?"]) {
  console.log(`\n${question}`);
  console.log("  Meaning:", (await search(question)).map((hit) => hit.heading).join(", "));
  console.log("  Both:   ", (await hybridSearch(question)).map((hit) => hit.heading).join(", "));
}
await db.close();
```

```text

The display shows E-47
  Meaning: Till, Oven, Grinder
  Both:    Fridge, Oven, Coffee machine

How much time off do I get?
  Meaning: Opening hours, Holiday, Late arrival
  Both:    Holiday, Late arrival, Allergies
```

These are real results. The right place for E-47 is *Coffee machine*. By meaning alone, it is **not** among the first three, because five devices with very similar error messages are in front of it. With both lists together, it is. And *Holiday* has moved up to first place.

It is not perfect: the coffee machine is only third. But third is enough, because the model gets all three pieces and reads exactly.

## Problem 2: the question makes no sense on its own

In a chat:

```text
Guest:  When are you open?
Bot:    Every day from 8 to 18.
Guest:  And on public holidays?
```

If you search for "And on public holidays?", the context is missing. Let the model write a **complete question** first:

```ts
// rewrite.ts
import { ask } from "./ai.ts";

export async function completeQuestion(history: string, question: string): Promise<string> {
  return ask(
    `<conversation>\n${history}\n</conversation>\n\n<question>${question}</question>\n\nRewrite the question so that it can be understood without the conversation. Change nothing about its meaning. If it is already complete, repeat it. Answer with the question only.`,
  );
}
```

From this comes, for example, "Is the café open on public holidays?", and the search finds it. For this small task, a small, quick model is enough.

## Problem 3: the right piece is only in 12th place

Then **fetch more and sort them again**:

1. The search fetches 30 candidates. Fast, but rough.
2. A **reranker** reads the question and each candidate *together*, and sorts them anew. Slower, but much more exact.
3. The best 5 go to the model.

There are finished rerankers, for example from Voyage AI or Cohere, and also open ones that you run yourself. It is like a job application: first you sort by the papers, and then you talk to the best ones.

## Problem 4: the pieces are bad

Often it is not because of the search at all:

- The piece says "This applies for 14 days", and nobody knows what. → Take headings along.
- The same rule is there in three versions from three years. → Tidy up, save the date, and filter.
- The answer is spread over two documents. → Fetch more pieces.

**Look at the pieces before you build a complicated search.**

## In which order?

1. Look at the pieces and repair them.
2. Combine meaning and words (hybrid).
3. Complete the question, if it is a chat.
4. A reranker.

After each step: **measure**. The next note shows how. Without measuring, you build four things, and do not know which one helped.

## When one search is not enough

"Compare the holiday rules of 2025 and 2027" needs two searches. Then you give the search to the model as a **tool**, and it searches as often as it needs. This is called *agentic RAG*. You will learn about tools in the next group.

## Common mistakes

- **Building everything at once.**
- **Adding up different kinds of points.** Use places.
- **Forgetting the language in the word search.** `'english'` does not know German endings.
- **A reranker over bad pieces.** It then sorts rubbish very exactly.

## Check yourself

1. When is a word search better than embeddings?
2. How do you combine two lists of results?
3. What do you do with "And on Sundays?"
4. What do you look at first when the search is bad?

## Answers

1. With codes, names and exact terms.
2. By the places in both lists, and not by the points.
3. Let it be rewritten into a complete question with the help of the conversation.
4. The pieces themselves.
