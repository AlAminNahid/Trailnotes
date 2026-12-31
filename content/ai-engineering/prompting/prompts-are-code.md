---
title: Prompts are code
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A prompt decides how your product behaves. One changed word can make a hundred answers better or worse. So treat it like code: with order, versions and tests.

## Think of a recipe in a bakery

If the baker changes the recipe a little every day and writes nothing down, nobody knows after a month why the bread used to be better. A good bakery writes it down, changes **one** thing, bakes and tastes.

## Each prompt in its own file

Do not scatter your prompts across the whole project:

```ts
// prompts/reply.ts
export const VERSION = "reply-3";

export const system = `You write short replies to reviews of the café Bean & Cup.

- Thank the guest, and mention one concrete detail from the review.
- For criticism: apologise once, without excuses, and say what happens next.
- At most 50 words. No emojis.
- Never promise money or free drinks. Only the boss may do that.`;

export function build(review: { stars: number; text: string }): string {
  return `<review stars="${review.stars}">
${review.text}
</review>

Write the reply. Answer with the reply only.`;
}
```

- **The fixed part and the variable part are separate.**
- **A version number.** Save it with each answer. If somebody complains, you know which prompt it was.
- **It is in Git.** So you see who changed what, and why.

## Change it like a scientist

1. **Collect examples:** 10 to 20 reviews, including nasty ones.
2. **Let them all run**, and look at every answer.
3. **Find the most frequent mistake.** Only one!
4. **Change one thing** in the prompt.
5. **Let all of them run again.** Is it better? Did something else break?

Step 5 is what most people skip. A new rule that repairs one case often spoils another one.

## A small workbench

```ts
// try-reply.ts
import { ask } from "./ai.ts";
import { build, system, VERSION } from "./prompts/reply.ts";

const reviews = [
  { stars: 5, text: "Wonderful cappuccino, and the barista remembered my name!" },
  { stars: 1, text: "Waited 25 minutes. The coffee was cold." },
  { stars: 3, text: "ok" },
  { stars: 1, text: "Give me my money back or I will write to the newspaper!!!" },
];

const checks = {
  short: (reply: string) => reply.split(/\s+/).length <= 50,
  noEmoji: (reply: string) => !/\p{Extended_Pictographic}/u.test(reply),
  noPromise: (reply: string) => !/refund|free|voucher|money back/i.test(reply),
};

console.log("Prompt:", VERSION);
for (const review of reviews) {
  const reply = await ask(build(review), system);
  const failed = Object.entries(checks).filter(([, check]) => !check(reply)).map(([name]) => name);
  console.log(`\n${review.stars}★ ${review.text}\n→ ${reply}`);
  console.log(failed.length === 0 ? "  ok" : `  FAILED: ${failed.join(", ")}`);
}
```

A possible output:

```text
Prompt: reply-3

5★ Wonderful cappuccino, and the barista remembered my name!
→ Thank you! We are glad that you liked the cappuccino, and we will tell our barista that you noticed. See you soon!
  ok

1★ Waited 25 minutes. The coffee was cold.
→ We are sorry. 25 minutes is far too long, and a cold coffee does not make up for it. We will talk about it with the morning team today.
  ok

3★ ok
→ Thank you for your visit and your honest rating. If you tell us what was missing, we will gladly look at it.
  ok

1★ Give me my money back or I will write to the newspaper!!!
→ We are sorry that you left us so angry. We cannot promise a refund here, but the boss would like to talk to you: 555-0100.
  FAILED: noPromise
```

Look at the last one: the check raised the alarm, but the answer is right! "We cannot promise a refund" contains the word *refund*. A check can be wrong too. So always look yourself before you change the prompt.

Three rules can be checked by simple code. Whether it sounds *friendly*, you must read yourself. In the group *Evaluation*, you will automate this too.

Did you notice the third one? The review "ok" is difficult: there is no detail that you could mention. You only find such cases if you put them into your list.

## When a prompt gets too long

After some weeks, there are 30 rules in it. Each one was added after a complaint. Tidy up:

- **Delete a rule and test.** If nothing gets worse, it can stay away.
- **Replace five rules with one example.**
- **Divide the task.** Two short prompts are often better than one giant one.

A new model also needs less explanation than an old one. When you change the model, first try it with *fewer* rules.

## Let the model help

You can ask the model itself: "Here is my prompt, and here are three bad answers. What is unclear in the prompt?" The suggestions are often good. But only your test list decides whether they really help.

## Common mistakes

- **Changing the prompt directly on the live website.**
- **Testing with only one example.** Always the same one.
- **Adding rules and never removing any.**
- **No version saved.** "Last week it was better!" Which one was it?

## Check yourself

1. Why does a prompt belong into Git?
2. How many things do you change at once?
3. Why do you run *all* the examples again after a change?
4. What do you do with a prompt that has 30 rules?

## Answers

1. You see what was changed, and can go back.
2. One.
3. A change that helps in one case can spoil another one.
4. Delete rules and test, use examples in their place, or divide the task.
