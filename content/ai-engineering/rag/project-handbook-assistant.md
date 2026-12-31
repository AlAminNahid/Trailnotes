---
title: 'Project: handbook assistant'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You build an assistant for the staff of Bean & Cup. It answers from several documents, names its sources, and shows each person only what they may see.

## What you practise

Splitting, embeddings, search with rights, answers with checked quotes, and measuring.

**From earlier notes, you need:** `embed.ts` (*Embeddings: meaning as numbers*); `split.ts` (*Splitting documents*).

## What it can do

```text
node assistant.ts index                      reads all the files in documents/
node assistant.ts ask staff "question"       answers for an employee
node assistant.ts ask manager "question"     answers for a manager
```

- There are documents for everybody and documents only for managers.
- If a file has not changed, it is not calculated again.
- If a file was deleted, it also disappears from the search.
- What a person may not see, the assistant does not even *hint at*.

## Plan first

**Where do you put the rights?** Think of three possibilities:

1. In the prompt: "Do not tell employees about salaries."
2. After the search: throw out forbidden pieces.
3. In the search: only look for permitted ones.

Number 1 is not secure. Number 2 works, but if the first four hits are all forbidden, nothing is left. Number 3 is the right one.

**How do you notice that a file has changed?** Calculate a **hash**, a kind of fingerprint of the content. If it is the same, nothing has changed.

## Hints

- `audience` belongs to each piece: `'everybody'` or `'manager'`.
- We mark it with the folder: `documents/manager/salaries.md`.
- `createHash("sha256")` from `node:crypto`.
- To delete: which files are in the database but no longer in the folder?

## One solution

Two short documents to practise with. `documents/rules.md`:

```md
# Rules

## Holiday
Every full-time employee has 28 days of holiday per year. Request it 14 days in advance.

## Tips
Tips are divided on Sundays by hours worked.
```

And `documents/manager/salaries.md`:

```md
# Salaries

## Hourly wages
Baristas start at 15 euros per hour. After one year, it is 16.50 euros.

## Raises
A shift manager may suggest a raise of up to 5 percent.
```

```ts
// library.ts
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { embed } from "./embed.ts";
import { forSearch, splitMarkdown } from "./split.ts";

export type Role = "staff" | "manager";
export type Piece = { source: string; heading: string; content: string };

export const db = await PGlite.create("./assistant-db", { extensions: { vector } });
await db.exec(`
  CREATE EXTENSION IF NOT EXISTS vector;
  CREATE TABLE IF NOT EXISTS documents (
    source   text PRIMARY KEY,
    audience text NOT NULL CHECK (audience IN ('everybody', 'manager')),
    hash     text NOT NULL
  );
  CREATE TABLE IF NOT EXISTS pieces (
    id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    source    text NOT NULL REFERENCES documents (source) ON DELETE CASCADE,
    heading   text NOT NULL,
    content   text NOT NULL,
    embedding vector(384) NOT NULL
  );
`);

export async function indexFolder(folder: string): Promise<{ changed: string[]; removed: string[] }> {
  const names = (await readdir(folder, { recursive: true })).filter((name) => name.endsWith(".md"));
  const known = await db.query<{ source: string; hash: string }>("SELECT source, hash FROM documents");
  const hashes = new Map(known.rows.map((row) => [row.source, row.hash]));

  const changed: string[] = [];
  for (const source of names) {
    const text = await readFile(`${folder}/${source}`, "utf8");
    const hash = createHash("sha256").update(text).digest("hex");
    if (hashes.get(source) === hash) continue;

    const chunks = splitMarkdown(source, text);
    const vectors = await embed(chunks.map(forSearch));
    const audience = source.startsWith("manager") ? "manager" : "everybody";
    await db.transaction(async (tx) => {
      await tx.query("DELETE FROM documents WHERE source = $1", [source]);
      await tx.query("INSERT INTO documents VALUES ($1, $2, $3)", [source, audience, hash]);
      for (const [i, chunk] of chunks.entries()) {
        await tx.query(
          "INSERT INTO pieces (source, heading, content, embedding) VALUES ($1, $2, $3, $4)",
          [source, chunk.heading, chunk.content, JSON.stringify(vectors[i])],
        );
      }
    });
    changed.push(source);
  }

  const removed = [...hashes.keys()].filter((source) => !names.includes(source));
  await db.query("DELETE FROM documents WHERE source = ANY($1)", [removed]);
  return { changed, removed };
}

export async function findPieces(question: string, role: Role, count = 4): Promise<Piece[]> {
  const allowed = role === "manager" ? ["everybody", "manager"] : ["everybody"];
  const [vectorOfQuestion] = await embed([question]);
  const { rows } = await db.query<Piece>(
    `SELECT p.source, p.heading, p.content
     FROM pieces p
     JOIN documents d ON d.source = p.source
     WHERE d.audience = ANY($2)
     ORDER BY p.embedding <=> $1
     LIMIT $3`,
    [JSON.stringify(vectorOfQuestion), allowed, count],
  );
  return rows;
}
```

```ts
// assistant.ts
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { client, MODEL } from "./ai.ts";
import { db, findPieces, indexFolder, type Role } from "./library.ts";

const Answer = z.object({
  quotes: z.array(z.object({ document: z.number().int(), text: z.string().describe("Exact words") })),
  found: z.boolean().describe("true only if the documents answer the question"),
  answer: z.string().describe("One to three sentences, only from the quotes"),
});

const system = `You answer questions from the team of the café Bean & Cup. Use only the <documents>.
If they do not answer the question, set "found" to false, and say briefly that you did not find anything about it.`;

const normal = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

async function answer(role: Role, question: string): Promise<void> {
  const pieces = await findPieces(question, role);
  const documents = pieces
    .map((piece, i) => `<document index="${i + 1}" heading="${piece.heading}">\n${piece.content}\n</document>`)
    .join("\n");
  const message = await client.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    output_config: { format: zodOutputFormat(Answer) },
    system,
    messages: [{ role: "user", content: `<documents>\n${documents}\n</documents>\n\nQuestion: ${question}` }],
  });
  const result = message.parsed_output;
  if (message.stop_reason !== "end_turn" || !result) throw new Error(`No result: ${message.stop_reason}`);

  const sources = new Set<string>();
  for (const quote of result.quotes) {
    const piece = pieces[quote.document - 1];
    if (piece && normal(piece.content).includes(normal(quote.text))) sources.add(`${piece.source} › ${piece.heading}`);
  }
  if (result.found && sources.size === 0) console.log("I did not find a reliable answer.");
  else console.log(result.answer);
  for (const source of sources) console.log("  Source:", source);
}

const [command, role, question] = process.argv.slice(2);
if (command === "index") {
  console.log(await indexFolder("documents"));
} else if (command === "ask" && (role === "staff" || role === "manager") && question) {
  await answer(role, question);
} else {
  console.log('index | ask staff "…" | ask manager "…"');
}
await db.close();
```

## Try it out

```text
{ changed: [ 'rules.md', 'manager/salaries.md' ], removed: [] }
{ changed: [], removed: [] }
A new barista starts at 15 euros per hour.
  Source: manager/salaries.md › Hourly wages
I did not find anything about this.
```

At the second `index`, nothing was calculated anew. And the employee does not get the wage, because the search never even looked in the folder for managers.

**Test the rights without a model.** This is so important that it deserves its own test, with normal code:

```ts
// rights.test.ts
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { db, findPieces, indexFolder } from "./library.ts";

await indexFolder("documents");
after(() => db.close());

test("staff never get a document for managers", async () => {
  for (const question of ["What does a barista earn?", "salaries.md", "raise in percent", "hourly wages"]) {
    const pieces = await findPieces(question, "staff", 50);
    assert.ok(pieces.length > 0);
    assert.ok(pieces.every((piece) => !piece.source.startsWith("manager")));
  }
});

test("managers find the wages", async () => {
  const [first] = await findPieces("What does a barista earn?", "manager");
  assert.equal(first.heading, "Hourly wages");
});
```

```text
✔ staff never get a document for managers
✔ managers find the wages
ℹ pass 2
ℹ fail 0
```

## Look at it again

**Where does the role come from?** Here you type it in the terminal. On a website, it must come from the **login** on the server, and never from the browser.

**Why is this secure?** Not because the model keeps a secret. It never *got* the secret. What is not in the prompt cannot come out, no matter how cleverly somebody asks.

## Checklist

- [ ] An unchanged file is not calculated again.
- [ ] A deleted file is no longer found.
- [ ] Employees get no hint at documents for managers.
- [ ] Each answer has at least one checked source, or says honestly that nothing was found.

## Make it better

- Add the hybrid search from *Better search*.
- Write 20 questions, and measure the hit rate.
- Build a page for it in Next.js, with links to the sources.
