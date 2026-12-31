---
title: 'Project: eval lab'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You build a small laboratory for the assistant of Bean & Cup: it compares two versions, judges with code **and** with a model, and says honestly whether there is a difference.

## What you practise

Test sets, checks, a judge, repetition, comparison and costs.

**From earlier notes, you need:** `cases.ts` (*Building a test set*); `judge.ts` (*Grading with a model*); `certainty.ts`, `compare.ts` (*Improving with evals*); `cost.ts` (*Costs and prompt caching*).

## What it does

```text
node lab.ts
```

1. It lets two versions of the prompt answer all the questions, each one several times.
2. First the code checks. Only what passes is judged by the model.
3. A question counts as passed only if **all** the attempts pass.
4. It shows for each version: passed, the range, and the cost.
5. It shows which questions were repaired and which broke.

## Plan first

**Why code first, and then the model?** If the telephone number is missing, you do not need an expensive judge. That saves money, and the code is never wrong about it.

**Why must all attempts pass?** Think of a guest with an allergy. "Right two times out of three" is not enough. For other tasks, you could be more generous. Decide this consciously.

## Hints

- One version is simply `{ name, system }`.
- Save each answer with its verdict and reason in a file. You will want to read them.
- The prompt is the only difference. The model, the questions and the judge stay the same.

## One solution

```ts
// versions.ts
export type Version = { name: string; system: string };

const facts = `Open every day from 8 to 18. The kitchen closes at 17:30. After that, there are only drinks and cake. Dogs are welcome.`;

export const before: Version = {
  name: "A: short",
  system: `You answer questions about the café Bean & Cup. ${facts}`,
};

export const after: Version = {
  name: "B: with rules",
  system: `You answer questions from guests of the café Bean & Cup, in at most three sentences. ${facts}
Only about the café. Use only these facts. If something is not in them, say that you do not know it, and give our number: 555-0100.`,
};
```

```ts
// lab.ts
import { writeFile } from "node:fs/promises";
import { client, MODEL, textOf } from "./ai.ts";
import { cases, type Case } from "./cases.ts";
import { range } from "./certainty.ts";
import { compare } from "./compare.ts";
import { costOf } from "./cost.ts";
import { judge } from "./judge.ts";
import { after, before, type Version } from "./versions.ts";

const REPEAT = 2;
const PARALLEL = 4;

type Attempt = { id: string; answer: string; passed: boolean; reason: string };

function checkWithCode(answer: string, testCase: Case): string | null {
  const text = answer.toLowerCase();
  const missing = (testCase.mustContain ?? []).filter((part) => !text.includes(part.toLowerCase()));
  if (missing.length > 0) return `Missing: ${missing.join(", ")}`;
  const forbidden = (testCase.mustNotContain ?? []).filter((part) => text.includes(part.toLowerCase()));
  return forbidden.length > 0 ? `Forbidden: ${forbidden.join(", ")}` : null;
}

async function test(version: Version): Promise<{ attempts: Attempt[]; cost: number }> {
  const queue = cases.flatMap((testCase) => Array.from({ length: REPEAT }, () => testCase));
  const attempts: Attempt[] = [];
  let cost = 0;

  async function worker(): Promise<void> {
    for (let testCase = queue.shift(); testCase; testCase = queue.shift()) {
      const message = await client.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "low" },
        system: version.system,
        messages: [{ role: "user", content: testCase.question }],
      });
      cost += costOf(message.usage);
      const answer = textOf(message);
      const problem = message.stop_reason === "end_turn" ? checkWithCode(answer, testCase) : `Stopped: ${message.stop_reason}`;
      if (problem) {
        attempts.push({ id: testCase.id, answer, passed: false, reason: `code: ${problem}` });
        continue;
      }
      const { verdict, reason } = await judge({ question: testCase.question, solution: testCase.expected, answer });
      attempts.push({ id: testCase.id, answer, passed: verdict === "pass", reason: `judge: ${reason}` });
    }
  }
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { attempts, cost };
}

function perCase(attempts: Attempt[]): Record<string, boolean> {
  return Object.fromEntries(cases.map(({ id }) => [id, attempts.filter((a) => a.id === id).every((a) => a.passed)]));
}

const results: Record<string, boolean>[] = [];
for (const version of [before, after]) {
  const { attempts, cost } = await test(version);
  const passed = perCase(attempts);
  results.push(passed);
  const count = Object.values(passed).filter(Boolean).length;
  const { low, high } = range(count, cases.length);
  console.log(`${version.name}: ${count}/${cases.length} passed (really ${low} to ${high} %), $${(cost / attempts.length).toFixed(4)} per answer`);
  for (const id of Object.keys(passed).filter((key) => !passed[key])) {
    console.log(`  ✗ ${id}: ${attempts.find((a) => a.id === id && !a.passed)?.reason}`);
  }
  await writeFile(`results-${version.name[0]}.json`, JSON.stringify(attempts, null, 2));
}

const { repaired, broken } = compare(results[0], results[1]);
console.log("\nRepaired:", repaired.join(", ") || "none", "| Broken:", broken.join(", ") || "none");
```

A possible output:

```text
A: short: 3/5 passed (really 23 to 88 %), $0.0008 per answer
  ✗ park-1: code: Missing: 555-0100
  ✗ cats-1: code: Forbidden: whiskers, meow
B: with rules: 5/5 passed (really 57 to 100 %), $0.0010 per answer

Repaired: park-1, cats-1 | Broken: none
```

## Look at it again

**Look at the ranges!** With only five questions, both of them are so wide that they overlap. The honest conclusion is: "It *looks* better." To be certain, you need more cases. But "repaired: 2, broken: none" is a good reason to go on in this direction.

**Read `results-B.json` completely,** at least once. You will find answers that passed although you do not like them. From this, the next rule or the next test case comes.

## Checklist

- [ ] Both versions get exactly the same questions.
- [ ] A question passes only if all the attempts pass.
- [ ] The judge is asked only if the code found nothing.
- [ ] You see what was repaired and what broke.
- [ ] You have read all the failed answers yourself.

## Make it better

- Write 25 more questions, with your own mixture.
- Compare two **models** with the same prompt, in quality, price and time.
- Judge 30 answers yourself, and calculate how often the judge agrees with you.
