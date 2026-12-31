---
title: Measuring the search
reviewed: 2027-01-01
reviewEveryMonths: 6
---

"I think it is better now." This is not good enough. With 20 questions and a small program, you **know** it. This is the most useful hour in the whole RAG project.

**From earlier notes, you need:** `embed.ts` (*Embeddings: meaning as numbers*); `handbook.md`, `split.ts` (*Splitting documents*); `store.ts` (*Vector search with PostgreSQL*); `hybrid.ts` (*Better search*).

## Think of a treasure map with a solution

You hide 20 treasures yourself and write down where. Then you send somebody to look for them. Afterwards you count: how many did they find? You can do this because you know the right answers.

## The list

For each question, you write down **in which section** the answer is. You need no model for this:

```ts
// questions.ts
export const questions: { question: string; expected: string }[] = [
  { question: "When do you open?", expected: "Opening hours" },
  { question: "Can I still order soup at quarter to six?", expected: "Opening hours" },
  { question: "How much time off do I get?", expected: "Holiday" },
  { question: "Can I take two weeks off at Christmas?", expected: "Holiday" },
  { question: "I have a fever, what now?", expected: "Illness" },
  { question: "When do I need a doctor's note?", expected: "Illness" },
  { question: "Is the brownie safe for somebody with a nut allergy?", expected: "Allergies" },
  { question: "The guest says the coffee was cold", expected: "Complaints" },
  { question: "May I give 15 euros back?", expected: "Complaints" },
  { question: "What does E-47 mean?", expected: "Coffee machine" },
  { question: "The pump makes strange noises and shows E-74", expected: "Coffee machine" },
  { question: "Can I bring my poodle?", expected: "Dogs" },
  { question: "How is the tip money shared?", expected: "Payment and tips" },
  { question: "Do you take credit cards?", expected: "Payment and tips" },
  { question: "What is the wifi password?", expected: "Laptops" },
  { question: "My bus is delayed by 20 minutes", expected: "Late arrival" },
];
```

**Write the questions as real people ask them.** Not "What are the opening hours?", because these are the words from the document. "Can I still order soup at quarter to six?" is a real question. The best ones come from real users.

## Two numbers

- **Hit rate at 3:** in how many cases is the right piece among the first three? This is the most important number. If it is not there, the model cannot answer.
- **Average place** (as MRR): first place gives 1 point, second place 1/2, third place 1/3, and not found 0. The average shows whether the right piece is *at the top*.

```ts
// measure.ts
import { readFile } from "node:fs/promises";
import { hybridSearch } from "./hybrid.ts";
import { questions } from "./questions.ts";
import { splitMarkdown } from "./split.ts";
import { db, saveDocument, search, type Hit } from "./store.ts";

await saveDocument("handbook.md", splitMarkdown("handbook.md", await readFile("handbook.md", "utf8")));

async function measure(name: string, find: (question: string) => Promise<Hit[]>): Promise<void> {
  let found = 0;
  let points = 0;
  const missed: string[] = [];
  for (const { question, expected } of questions) {
    const hits = await find(question);
    const place = hits.findIndex((hit) => hit.heading === expected) + 1;
    if (place === 0) missed.push(`${question} → ${hits.map((hit) => hit.heading).join(", ")}`);
    else {
      found++;
      points += 1 / place;
    }
  }
  console.log(`${name.padEnd(8)} hit rate ${found}/${questions.length}, MRR ${(points / questions.length).toFixed(2)}`);
  for (const line of missed) console.log(`   missed: ${line}`);
}

await measure("Meaning", (question) => search(question, 3));
await measure("Both", (question) => hybridSearch(question, 3));
await db.close();
```

```text
Meaning  hit rate 16/16, MRR 0.94
Both     hit rate 15/16, MRR 0.94
   missed: The guest says the coffee was cold → Coffee machine, Allergies, Payment and tips
```

These are real numbers from our handbook. Now you do not have to believe anything. You see it.

## How to read it

**Look at the misses, and not only at the number.** Each one tells a story. Is a word missing in the document that everybody uses? Is the piece too long? Is the question itself unclear? Often it is enough to improve *the document*.

**"Both" is not better everywhere!** With this small, clean handbook, the simple search found everything, and the combined one missed a question. In the last note, with many similar error codes, it was the other way round. That is exactly why you measure: what helped in a blog article, or in the last note, may do nothing for you.

**16 questions are a beginning.** One single question more or less already changes the result by 6 percent. Do not celebrate small differences. With 50 to 100, it becomes reliable.

## Two halves, two measurements

| What is measured? | Question | How? |
| --- | --- | --- |
| **The search** | Was the right piece found? | This list. Fast and free |
| **The answer** | Is what the model wrote right? | Group *Evaluation* |

Always measure the search **first**. If it does not find the right piece, there is no need to look at the answer.

## Also collect questions without an answer

"Do we have a parking space?" is not in the handbook. Here you do not measure the search, but whether the model honestly says so. You need such questions too. Otherwise you will never notice that it is guessing.

## Let it run each time

Save the numbers. Run the program after **every** change: a new embedding model, a different size of the pieces, a new document. It takes seconds and costs nothing.

## Common mistakes

- **Questions with the same words as in the document.** Then everything looks perfect.
- **Letting the model invent all the questions.** They are too clean. Mix in real ones.
- **Changing the search until these 16 questions are right**, and no others. Keep a few aside that you do not look at.
- **Only looking at the average.**

## Check yourself

1. What does "hit rate at 3" say?
2. Why should the questions not have the same words as the document?
3. What do you measure first: the search or the answer?
4. Why do you need questions without an answer?

## Answers

1. In how many cases the right piece is among the first three.
2. Real people ask differently. Otherwise the test is too easy.
3. The search. Without the right piece, the answer cannot be right.
4. To check whether the model honestly says that it does not know.
