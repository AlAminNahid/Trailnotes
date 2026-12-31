---
title: 'What makes a good prompt?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A **prompt** is what you send to the model. A better prompt is the cheapest way to better results. You need no tricks and no magic words. You need clear words.

## Think of a new colleague on the first day

They are very clever, but they know nothing about your café. You say: "Write something about our new drink." What will come? Something. You did not say for whom, how long, or what matters.

Here is the best test: **would a new colleague understand your prompt without asking back?** If not, the model does not understand it either.

## From bad to good

**Bad:**

```text
Write something about our iced latte.
```

**Better:**

```text
Write a text for our menu about the iced latte.

It is for guests who are standing in the queue and have ten seconds.
Mention: double espresso, cold oat milk, no sugar.
One or two sentences. No exclamation marks. Do not use the word "delicious".
```

What was added?

1. **The task:** a text for the menu.
2. **For whom and why:** guests in a queue with little time.
3. **The facts:** what is in it.
4. **The form:** one or two sentences, and what must not be in it.

## Say why

Give a reason for your rules. The model can then think along:

| Without a reason | With a reason |
| --- | --- |
| "Never use abbreviations." | "The text is read out by a computer voice, so do not use abbreviations. It would pronounce them wrongly." |
| "Be short." | "The text appears on a watch. There is room for about 10 words." |

With the second version, it also avoids other things that a voice cannot read, without you naming them.

## Say what to do, and not only what not to do

"Don't write so stiffly" leaves everything open. "Write as you would explain it to a friend over a coffee" is something that you can follow.

## Say what "finished" means

- "Give me 5 suggestions, each with at most 6 words."
- "Answer with *yes* or *no* only."
- "If something is missing, ask me one question. Do not guess."

The last one is often forgotten. Without it, a model fills gaps by guessing.

## One task at a time

"Read this email, find out what it is about, translate it, write an answer, and rate how angry the customer is." That can work. But if one of the five is bad, it is hard to find out why. Divide big tasks into several calls. Each one is easier to test.

## Trying it out

```ts
// menu-text.ts
import { ask } from "./ai.ts";

const facts = { name: "Iced latte", contents: "double espresso, cold oat milk, no sugar" };

const prompt = `Write a text for our menu about the ${facts.name}.

It is for guests who are standing in the queue and have ten seconds.
Mention: ${facts.contents}.
One or two sentences. No exclamation marks. Do not use the word "delicious".
Answer with the text only.`;

console.log(await ask(prompt));
```

A possible answer:

```text
Double espresso over cold oat milk, with no sugar. Cold, clear and ready before your train leaves.
```

A prompt in a program is a **template**: the rules stay the same, and only the facts change.

## What you do not need

- **"Please" and "thank you":** they do no harm, but they do not make it better either.
- **THREATS IN CAPITAL LETTERS:** "THIS IS EXTREMELY IMPORTANT!!!" With modern models, this tends to make things worse. They then take this one rule too seriously and forget the others.
- **"You are the best expert in the world":** facts about the task help more.
- **Secret formulas from the internet.** What worked with an old model is often useless today.

## Common mistakes

- **Too little information.** "Make it better." Better in which way?
- **Contradictions.** "Be detailed" at the top, and "at most two sentences" at the bottom.
- **Changing five things at once.** Then you do not know what helped.
- **Trying it once and being satisfied.** Try it with several different facts.

## Check yourself

1. What is the best test for a prompt?
2. Why do you give reasons for a rule?
3. What is the problem with "Don't be boring"?
4. What is a template?

## Answers

1. Would a new colleague understand it without asking back?
2. The model then understands the purpose and also gets similar cases right.
3. It does not say what should be done instead.
4. A prompt with fixed rules in which only the facts are exchanged.
