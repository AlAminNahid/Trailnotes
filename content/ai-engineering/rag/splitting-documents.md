---
title: Splitting documents
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You cannot search in a whole book. You search for the right *page*. So each document is first cut into pieces. In English, they are called **chunks**. How you cut decides how good your answers are.

## Think of cutting a cake

If you cut it into crumbs, nobody can tell what kind of cake it was. If you do not cut it at all, nobody can eat it. A good piece is so big that you can taste all the layers.

## Too small, too big

| | Problem |
| --- | --- |
| **Too small** (one sentence) | "It is 14 days." What is? The context is missing |
| **Too big** (20 pages) | Ten topics in one vector. It fits everything a little, and nothing well |

A good beginning: **150 to 400 words**, or one section with one topic.

## The best cut: where the author has already cut

Most documents have headings. The author has already thought about what belongs together. Use that!

Our practice document for this group is a small handbook of Bean & Cup. Its sections are shorter than in real life, so that you can read everything. Save it as `handbook.md`:

```md
# Handbook Bean & Cup

## Opening hours
We are open every day from 8 to 18. On public holidays we are closed. The kitchen closes at 17:30. After that, there are only drinks and cake.

## Holiday
Every full-time employee has 28 days of holiday per year. Please request it at least 14 days in advance from the shift manager. In December, nobody can take more than 5 days in a row, because it is our busiest month.

## Illness
Call the shift manager before 7 o'clock if you cannot come. From the third day on, we need a note from the doctor. Please do not come to work with a cough or a fever.

## Allergies
Never guess when a guest asks about allergies. Get the folder with the ingredients from the kitchen. If you are not sure, say so, and recommend something else. Nuts are used in our kitchen, so we can never promise that something is free of nuts.

## Complaints
Listen first, and apologise. You may give a new drink at once. Refunds of up to 10 euros are allowed without asking. For more, please ask the shift manager.

## Coffee machine
Clean the milk nozzle after each drink. Every evening, run the cleaning programme with one tablet. If error E-47 appears, the water tank is empty or not in place. If error E-74 appears, the pump is defective: switch the machine off, and call the service on 555-0199.

## Dogs
Dogs are welcome if they are on a lead. There is a water bowl next to the door. Dogs are not allowed in the kitchen.

## Payment and tips
Guests can pay in cash or by card. Tips are collected in one box, and are divided on Sundays by hours worked.

## Laptops
Guests may work on their laptops until 12 o'clock. From noon on, we need the tables for people who eat. The password for the guest network is on the board.

## Late arrival
If you are more than 10 minutes late, call the shift manager. After three times in one month, there will be a talk.
```

## The code

```ts
// split.ts
export type Chunk = { source: string; heading: string; content: string };

const MAX_WORDS = 250;
const OVERLAP = 40;

function splitLong(text: string): string[] {
  const words = text.split(/\s+/);
  if (words.length <= MAX_WORDS) return [text];
  const parts: string[] = [];
  for (let start = 0; start < words.length; start += MAX_WORDS - OVERLAP) {
    parts.push(words.slice(start, start + MAX_WORDS).join(" "));
    if (start + MAX_WORDS >= words.length) break;
  }
  return parts;
}

export function splitMarkdown(source: string, markdown: string): Chunk[] {
  const chunks: Chunk[] = [];
  for (const section of markdown.split(/^## /m).slice(1)) {
    const lineEnd = section.indexOf("\n");
    const heading = section.slice(0, lineEnd).trim();
    const text = section.slice(lineEnd).trim();
    if (text === "") continue;
    for (const content of splitLong(text)) chunks.push({ source, heading, content });
  }
  return chunks;
}

export function forSearch(chunk: Chunk): string {
  return `${chunk.heading}\n${chunk.content}`;
}
```

```ts
// try-split.ts
import { readFile } from "node:fs/promises";
import { splitMarkdown } from "./split.ts";

const chunks = splitMarkdown("handbook.md", await readFile("handbook.md", "utf8"));
console.log(chunks.length, "chunks");
for (const { heading, content } of chunks) console.log(`${content.split(/\s+/).length} words`.padStart(9), heading);

const long = Array.from({ length: 600 }, (_, i) => `w${i}`).join(" ");
const parts = splitMarkdown("test", `## Long\n${long}`);
console.log(parts.map((part) => `${part.content.split(" ")[0]} to ${part.content.split(" ").at(-1)}`));
```

```text
10 chunks
 28 words Opening hours
 41 words Holiday
 35 words Illness
 45 words Allergies
 29 words Complaints
 47 words Coffee machine
 25 words Dogs
 22 words Payment and tips
 30 words Laptops
 23 words Late arrival
[ 'w0 to w249', 'w210 to w459', 'w420 to w599' ]
```

What happens here:

1. The text is cut at each `##`.
2. If a section is too long, it is divided further, with an **overlap** of 40 words. So a thought that lies exactly on the cut is complete in at least one of the pieces.
3. Each piece knows **where it comes from**. You need this later for the sources.

(Long sections are cut by the number of words here, and not at the end of a sentence. That is simple, and good enough because of the overlap.)

## Take the heading along

The function `forSearch` puts the heading before the text. That is a small step with a big effect. Look at this piece without a heading:

```text
Call the shift manager before 7 o'clock if you cannot come.
```

What is this about? With "Illness" in front, it is clear, to you and to the embedding model.

With long documents, take even more along: `Handbook > Staff > Illness`.

## Other kinds of documents

| Document | How do you cut? |
| --- | --- |
| Web page, Markdown | At headings |
| Questions and answers | Each question with its answer is one piece |
| Contract | At each paragraph (§) |
| Program code | At each function |
| Table | Never in the middle. Repeat the header line in each piece |
| PDF | First turn it into clean text. This is often the hardest part |

## Look at your pieces!

This is the most important advice in this note. Print out 20 random pieces and read them. **Would a person who sees only this one piece understand it?** You will find page numbers in the middle of a sentence, cut-up tables and "see above". Repair that first.

## Common mistakes

- **Cutting strictly after 1,000 characters.** In the middle of a word, in the middle of a table.
- **Losing the source.** Later nobody can check it.
- **Embedding menus, footers and cookie notices of web pages too.**
- **Never looking at the pieces.**

## Check yourself

1. What is a chunk?
2. What is the problem with very small pieces?
3. What is the overlap good for?
4. Why do you put the heading before the text?

## Answers

1. A piece of a document that is searched for and found on its own.
2. The context is missing, and one no longer knows what it is about.
3. A thought that lies on the cut is complete in at least one piece.
4. It says what the piece is about. This helps the search and the model.
