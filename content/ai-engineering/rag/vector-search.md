---
title: Vector search with PostgreSQL
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You have pieces and can turn them into numbers. Now you need a place where they are stored and quickly found again. You do not need a special new database for this. **PostgreSQL** can do it, with an extension called **pgvector**.

**From earlier notes, you need:** `embed.ts` (*Embeddings: meaning as numbers*); `handbook.md`, `split.ts` (*Splitting documents*).

## Think of a map with pins

Each piece of text is a pin on the map. A question comes, and you stick it onto the map too. Then you ask: "Which three pins are the closest?"

## Without installing anything

We take **PGlite** again: PostgreSQL inside your program. You know it from *Testing code with a database*. This time it saves into a folder:

```bash
npm install @electric-sql/pglite @electric-sql/pglite-pgvector
```

```ts
// store.ts
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { embed } from "./embed.ts";
import { forSearch, type Chunk } from "./split.ts";

export type Hit = Chunk & { id: number; similarity: number };

export const db = await PGlite.create("./handbook-db", { extensions: { vector } });

await db.exec(`
  CREATE EXTENSION IF NOT EXISTS vector;
  CREATE TABLE IF NOT EXISTS chunks (
    id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source    text NOT NULL,
    heading   text NOT NULL,
    content   text NOT NULL,
    embedding vector(384) NOT NULL
  );
`);

export async function saveDocument(source: string, chunks: Chunk[]): Promise<void> {
  const vectors = await embed(chunks.map(forSearch));
  await db.transaction(async (tx) => {
    await tx.query("DELETE FROM chunks WHERE source = $1", [source]);
    for (const [i, chunk] of chunks.entries()) {
      await tx.query(
        "INSERT INTO chunks (source, heading, content, embedding) VALUES ($1, $2, $3, $4)",
        [source, chunk.heading, chunk.content, JSON.stringify(vectors[i])],
      );
    }
  });
}

export async function search(question: string, count = 3): Promise<Hit[]> {
  const [vectorOfQuestion] = await embed([question]);
  const { rows } = await db.query<Hit>(
    `SELECT id, source, heading, content, 1 - (embedding <=> $1) AS similarity
     FROM chunks
     ORDER BY embedding <=> $1
     LIMIT $2`,
    [JSON.stringify(vectorOfQuestion), count],
  );
  return rows;
}
```

What is new:

- **`vector(384)`** is a column for a vector with 384 numbers. The number must fit your model.
- **`<=>`** calculates the **distance**. Small means close. So `ORDER BY … LIMIT 3` gives you the three closest.
- **`1 - distance`** is the similarity, as you know it.
- A vector is handed over as text: `[0.12, -0.03, …]`. `JSON.stringify` does exactly that.

`saveDocument` first deletes the old pieces of the same document. So you can run it again after each change, and nothing is in there twice. Everything happens in **one transaction**, so nobody ever searches in a half-empty table.

## Putting it in and searching

```ts
// index-handbook.ts
import { readFile } from "node:fs/promises";
import { splitMarkdown } from "./split.ts";
import { db, saveDocument } from "./store.ts";

const chunks = splitMarkdown("handbook.md", await readFile("handbook.md", "utf8"));
await saveDocument("handbook.md", chunks);
console.log("Saved:", chunks.length);
await db.close();
```

```ts
// find.ts
import { db, search } from "./store.ts";

for (const question of ["How much time off do I get?", "I have a fever, what now?", "Can I bring my poodle?"]) {
  console.log(`\n${question}`);
  for (const hit of await search(question)) console.log(hit.similarity.toFixed(2), hit.heading);
}
await db.close();
```

```text
Saved: 10

How much time off do I get?
0.34 Opening hours
0.33 Holiday
0.26 Late arrival

I have a fever, what now?
0.51 Illness
0.17 Allergies
0.14 Complaints

Can I bring my poodle?
0.46 Dogs
0.20 Illness
0.14 Opening hours
```

These are real results. "Fever" finds *Illness*, and "poodle" finds *Dogs*, without the word appearing anywhere.

Look at the first question too: *Holiday* comes only in second place, just behind *Opening hours*. "Time" and "off" also sound like opening hours. That is normal with a small model. And it is the reason why you fetch **three** pieces and not only one.

## Always the best three, even if nothing fits

Ask it: "Who won the football World Cup?" You still get three hits! The search always finds the *closest*, even if it is far away. So the model that answers must be allowed to say: "That is not in here." The next note is about that.

## Filtering at the same time

Here you see why PostgreSQL is so practical. It is a normal table, so you can use everything that you know:

```sql
SELECT heading, content
FROM chunks
WHERE audience = 'staff' AND language = 'en'
ORDER BY embedding <=> $1
LIMIT 3;
```

**The rights belong here**, into the `WHERE`. What a person may not see must not be found at all. It is no use to write into the prompt: "Do not show this to guests."

## When it gets big

With 10,000 pieces, PostgreSQL simply compares all of them. That takes a few milliseconds and is **exact**. Only with several hundred thousand is an index worth it:

```sql
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
```

**HNSW** does not look at all of them, but jumps from neighbour to neighbour. It is very fast, but only *nearly* exact: now and then, it overlooks a hit.

## With a real server

On a normal PostgreSQL, everything stays the same, only the connection is different: `pg` in place of PGlite. Neon and Supabase already have pgvector. With Docker, take the image `pgvector/pgvector`.

## Special vector databases

There are also Qdrant, Pinecone, Weaviate and others. They are good for many millions of vectors. Begin with PostgreSQL: your data, your rights and your backups are already there.

## Common mistakes

- **The wrong number in `vector(…)`.** You get an error such as "expected 384 dimensions, not 1024".
- **Sorting in the wrong direction.** With `<=>`, *small* is good.
- **Checking the rights only in the prompt.**
- **Saving the document again without deleting the old pieces.** Then the old and the new price are in there.

## Check yourself

1. What does `<=>` calculate?
2. What does the search give back if nothing fits?
3. Where do you check who may see what?
4. Do you need an HNSW index for 5,000 pieces?

## Answers

1. The distance between two vectors. Small means similar.
2. The closest pieces all the same, even if they have nothing to do with the question.
3. In the `WHERE` of the search.
4. No. Comparing all of them is fast enough and exact.
