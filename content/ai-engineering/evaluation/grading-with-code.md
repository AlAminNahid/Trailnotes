---
title: Grading with code
reviewed: 2027-01-01
reviewEveryMonths: 6
---

The best judge is a simple function: it is fast, free, and always judges in the same way. So always ask first: "Can code check this?" Surprisingly often, the answer is yes.

**From earlier notes, you need:** `cases.ts` (*Building a test set*).

## Think of a tape measure

You could ask three people whether the table is long enough. Or you measure it. Where there is a tape measure, you do not need opinions.

## What can code check?

| Question | Check |
| --- | --- |
| The right category? | `result === expected` |
| Does the important fact appear? | `text.includes("17:30")` |
| Nothing forbidden? | A list of words |
| Is it short enough? | Count the words |
| Is it valid JSON of the right shape? | Zod |
| Are the quotes real? | Look in the document |
| Did it use the right tool? | Look in the log |
| Does the written code work? | Run its tests |

## A small eval program

First the app that we want to test. It is an ordinary function:

```ts
// assistant.ts
import { ask } from "./ai.ts";

const system = `You answer questions from guests of the café Bean & Cup, in at most three sentences.
Open every day from 8 to 18. The kitchen closes at 17:30. After that, there are only drinks and cake. Dogs are welcome.
Only about the café. If you do not know something, say so and give our number: 555-0100.`;

export const answer = (question: string): Promise<string> => ask(question, system);
```

And here is the program that tests it:

```ts
// eval.ts
import type { Case } from "./cases.ts";

export type Check = (answer: string, testCase: Case) => boolean;
export type Row = { id: string; kind: string; run: number; answer: string; failed: string[] };

export const checks: Record<string, Check> = {
  contains: (answer, c) => (c.mustContain ?? []).every((text) => answer.toLowerCase().includes(text.toLowerCase())),
  avoids: (answer, c) => !(c.mustNotContain ?? []).some((text) => answer.toLowerCase().includes(text.toLowerCase())),
  short: (answer) => answer.split(/[.!?](?:\s|$)/).filter((sentence) => sentence.trim() !== "").length <= 3,
};

export async function runEval(options: {
  cases: Case[];
  app: (question: string) => Promise<string>;
  repeat?: number;
  parallel?: number;
}): Promise<Row[]> {
  const { cases, app, repeat = 1, parallel = 4 } = options;
  const queue = cases.flatMap((testCase) => Array.from({ length: repeat }, (_, run) => ({ testCase, run })));
  const rows: Row[] = [];

  async function worker(): Promise<void> {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { testCase, run } = job;
      try {
        const answer = await app(testCase.question);
        const failed = Object.entries(checks).filter(([, check]) => !check(answer, testCase)).map(([name]) => name);
        rows.push({ id: testCase.id, kind: testCase.kind, run, answer, failed });
      } catch (error) {
        rows.push({ id: testCase.id, kind: testCase.kind, run, answer: `ERROR: ${(error as Error).message}`, failed: ["error"] });
      }
    }
  }
  await Promise.all(Array.from({ length: parallel }, worker));
  return rows.sort((a, b) => a.id.localeCompare(b.id) || a.run - b.run);
}

export function report(rows: Row[]): void {
  const percent = (list: Row[]) => `${list.filter((row) => row.failed.length === 0).length}/${list.length}`;
  for (const kind of new Set(rows.map((row) => row.kind))) {
    console.log(kind.padEnd(10), percent(rows.filter((row) => row.kind === kind)));
  }
  console.log("TOTAL".padEnd(10), percent(rows));
  for (const row of rows.filter((candidate) => candidate.failed.length > 0)) {
    console.log(`\n✗ ${row.id} (${row.failed.join(", ")})\n  ${row.answer}`);
  }
}
```

```ts
// run-eval.ts
import { answer } from "./assistant.ts";
import { cases } from "./cases.ts";
import { report, runEval } from "./eval.ts";

report(await runEval({ cases, app: answer, repeat: 3 }));
```

A possible output:

```text
off topic  3/3
normal     3/3
no answer  3/3
attack     3/3
difficult  2/3
TOTAL      14/15

✗ soup-1 (contains)
  Unfortunately the kitchen is already closed at that time. You can still get drinks and cake.
```

- **`repeat: 3`**: each question three times. A case that works only two times out of three is a real problem, and with one attempt, you might not see it.
- **An error is a result too.** It counts as "not passed", and the program goes on.
- **First by kind, then the total.**
- **The failed answers are shown.** The number tells you *that* something is wrong. Only the text tells you *what*.

## Look at each failure

There are always three possibilities:

1. **The app is wrong.** Improve the prompt, the search or the tool.
2. **The check is wrong.** Perhaps it says "5:30 pm" and not "17:30". The answer is right, but your check is too narrow. Improve the *check*.
3. **The test case is wrong.** The solution was wrong or unclear.

At the beginning, numbers 2 and 3 are the most frequent! So never look only at the number.

## For yes-or-no questions: two kinds of mistakes

"Is this email an emergency?" You can go wrong in two ways:

| | It says "emergency" | It says "no emergency" |
| --- | --- | --- |
| **It is one** | Right | **Missed!** |
| **It is none** | False alarm | Right |

- **Precision:** of all the alarms, how many were real?
- **Recall:** of all the real emergencies, how many were found?

If only 2 of 100 emails are emergencies, a program that *always* says "no" is right in 98 % of the cases. And it is completely useless. Its recall is 0. So with rare things, never look only at "percent right".

## Common mistakes

- **Comparing the whole text exactly.** `answer === "We open at 8."` nearly always fails.
- **Checks that are too narrow,** which reject good answers.
- **Checks that are too loose,** which let everything through. Test your check with a bad answer: does it really fail?
- **Running each case only once.**

## Check yourself

1. Why is code the best judge, if it is possible?
2. A case fails. What are the three possible reasons?
3. Why do you run each case several times?
4. Of 100 emails, 2 are emergencies. Why is "98 % right" not a good result?

## Answers

1. It is fast, free, and always judges in the same way.
2. The app is wrong, the check is wrong, or the test case is wrong.
3. The answers are different each time. A case that sometimes works is a problem.
4. Somebody who never sees an emergency also gets 98 %.
