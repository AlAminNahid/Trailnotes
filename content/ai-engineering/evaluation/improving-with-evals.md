---
title: Improving with evals
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You have a test set and a judge. Now comes the actual work: making it better, step by step, without fooling yourself.

## Think of adjusting a coffee grinder

The coffee is sour. You turn the grinder a little, make a cup, taste it, and write it down. If you change the grind, the water and the beans at the same time, you may get a good cup. But you will never know why.

## The circle

```text
measure → look at the failures → find the most frequent cause → change ONE thing → measure again
   ▲                                                                                │
   └────────────────────────────────────────────────────────────────────────────────┘
```

## Step 1: look at the failures and sort them

Read all the failed answers, and write **one word** next to each: why?

```text
invented facts          ████████ 8
search found nothing    █████ 5
too long                ██ 2
wrong tone              █ 1
```

This simple list is worth gold. It shows you what is worth the effort. Many people spend a week on the tone, because one single answer annoyed them.

## Step 2: change the right place

| Cause | Where do you change something? |
| --- | --- |
| The search did not find it | Pieces, search. **Not** the prompt |
| It invents facts | "Only from the documents", quotes, permission to say "I don't know" |
| It misunderstands the task | Clearer prompt, an example |
| It is too difficult | More effort, divide the task, a stronger model |
| Wrong tool | Description of the tool |
| Code could do it | Take code |

## Step 3: is it really better?

Version A: 40 of 50. Version B: 43 of 50. Is B better? Perhaps. Perhaps B was simply lucky. This little function shows you **how certain** a number is:

```ts
// certainty.ts
export function range(passed: number, total: number): { low: number; high: number } {
  const z = 1.96;
  const p = passed / total;
  const middle = (p + (z * z) / (2 * total)) / (1 + (z * z) / total);
  const half = (z / (1 + (z * z) / total)) * Math.sqrt((p * (1 - p)) / total + (z * z) / (4 * total * total));
  return { low: Math.round((middle - half) * 100), high: Math.round((middle + half) * 100) };
}
```

```ts
// try-certainty.ts
import { range } from "./certainty.ts";

for (const [passed, total] of [[18, 20], [45, 50], [450, 500]]) {
  const { low, high } = range(passed, total);
  console.log(`${passed}/${total} = 90 %, but really between ${low} and ${high} %`);
}
```

```text
18/20 = 90 %, but really between 70 and 97 %
45/50 = 90 %, but really between 79 and 96 %
450/500 = 90 %, but really between 87 and 92 %
```

All three have "90 %". But with 20 cases, the truth can be anywhere between 70 and 97 %! (You do not have to understand the formula. It is called the *Wilson interval*.)

So a jump from 85 to 90 % with 20 cases means **nothing**. With 500, it means something.

## Compare case by case

More telling than two totals is this: which cases have **changed**?

```ts
// compare.ts
export type Results = Record<string, boolean>;

export function compare(before: Results, after: Results): { repaired: string[]; broken: string[] } {
  const ids = Object.keys(before).filter((id) => id in after);
  return {
    repaired: ids.filter((id) => !before[id] && after[id]),
    broken: ids.filter((id) => before[id] && !after[id]),
  };
}
```

```ts
// try-compare.ts
import { compare, type Results } from "./compare.ts";

const before: Results = { a: true, b: false, c: true, d: false, e: true, f: true };
const after: Results = { a: true, b: true, c: false, d: true, e: true, f: true };
console.log(compare(before, after));
```

```text
{ repaired: [ 'b', 'd' ], broken: [ 'c' ] }
```

"Two repaired, one broken": now look at the broken one. Why? Perhaps the new rule is too strict. With the totals alone (4 of 6, then 5 of 6), you would only have celebrated.

## Keep a diary

```text
Date    Change                              Work set   Exam   Cost per answer
4 Jan   Beginning                           31/40      –      $0.012
5 Jan   Quotes first                        35/40      –      $0.014
5 Jan   Effort low, not medium              34/40      –      $0.007
6 Jan   Heading into each piece             38/40      16/18  $0.007
```

After two weeks, you will no longer remember what you tried. And you see at a glance that the third step hardly cost any quality, but saved half the money.

## The exam

If you are happy with the working set, run the **exam set** once. Is the result similar? Good. Is it much worse? Then you have learned the working set by heart. Go back, and collect more varied examples.

If you look at the exam every day, it is no longer an exam.

## When do you stop?

- The goal that you set at the beginning is reached.
- Or three attempts in a row bring nothing more. Then ask bigger questions: is the task clear? Are the documents good? Should a person take over this part?

100 % is a warning sign. Your test is probably too easy.

## The gatekeeper

Put the most important cases into your automatic tests: if the prompt changes, they run, and if the result falls below your limit, the change does not go live. Take 20 to 30 important cases for this, so that it stays fast and cheap. The big run takes place at night.

## Common mistakes

- **Several changes at once.**
- **Celebrating small differences with few cases.**
- **Always improving the prompt, although the search is the problem.**
- **Only looking at quality.** Write down costs and time too.

## Check yourself

1. What do you do before you change anything?
2. 18 of 20 against 17 of 20: is it better?
3. Why do you compare case by case?
4. What does it mean if you get 100 %?

## Answers

1. Read the failures and sort them by cause.
2. You cannot say. With 20 cases, this is chance.
3. You see what was repaired and what broke.
4. The test is probably too easy.
