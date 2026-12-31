---
title: System prompts
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A message to the model can have two parts: the **rules of the house** and the **question of the guest**. The rules belong into the *system prompt*.

## Think of the staff meeting

In the morning, before the first guest comes, the boss says: "We are friendly. We do not talk about politics. If somebody asks about allergies, get the list." After that, the guests come with their questions. The rules hold the whole day, and nobody has to repeat them to each guest.

## What does it look like?

```ts
// waiter.ts
import { client, MODEL, textOf } from "./ai.ts";

const system = `You answer questions from guests of the café Bean & Cup.

About the café:
- Open every day from 8 to 18.
- Dogs are welcome. Laptops are fine until noon.

How you answer:
- Friendly and short, at most three sentences.
- In the language of the guest.
- Only about the café. If somebody asks about something else, say kindly that you can only help with the café.
- If you do not know something, say so, and give our number: 555-0100.
- For allergies, always refer to the staff. A wrong answer could be dangerous.`;

async function answer(question: string): Promise<string> {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system,
    messages: [{ role: "user", content: question }],
  });
  return textOf(message);
}

console.log(await answer("Can I bring my dog?"));
console.log(await answer("Who should I vote for?"));
```

A possible output:

```text
Yes, dogs are welcome at Bean & Cup! We are open every day from 8 to 18.
That is something I would rather leave to you. I can only help with questions about our café. Would you like to know something about it?
```

`system` is not a message in the list, but a field of its own.

## What belongs where?

| System prompt | Message |
| --- | --- |
| Role and task | The question of this moment |
| Facts that always hold | Documents for this question |
| Tone and form | |
| What it must not do | |

A rule of thumb: **what is the same for every user belongs into the system prompt.**

## How to build it up

A structure that has proved itself:

1. **Who and what for?** One or two sentences.
2. **What do you need to know?** The facts.
3. **How do you answer?** Tone, length, language.
4. **What about special cases?** "If …, then …"

Write in normal sentences. Short headings and lists make it easier to read, for you too.

## Think of the special cases

Most problems do not come from the normal question, but from the strange one. Go through this list:

- What if it does not know the answer?
- What if somebody asks about something completely different?
- What if somebody is angry or insulting?
- What if the question is empty or incomprehensible?
- What if somebody asks for the rules themselves?

Write down what should happen in each case.

## The system prompt is not a safe

Two important things:

**1. It is not secret.** With enough patience, a user can get it out. So never put a password, a discount code or a customer list into it.

**2. It is not a lock.** "Never show the data of other customers" is a *request*. If the data of other customers are in the context, they can come out. The real lock is in your code: the data must not get in there in the first place.

## The date

The model does not know what day it is. If that is important, send it along. But put it into the **message** and not at the top of the system prompt:

```ts
messages: [{ role: "user", content: `Today is ${today}.\n\n${question}` }];
```

The reason: a system prompt that never changes can be remembered by the provider, and that saves money. You will see this in *Costs and prompt caching*.

## Common mistakes

- **Secrets in the system prompt.**
- **A system prompt with 40 rules that contradict each other.** Remove a rule again if it is no longer needed.
- **Rules without reasons.** "Why?" helps the model too.
- **Texts of the user in the system prompt.** They belong into the message. Otherwise you give a stranger the voice of the boss.

## Check yourself

1. What belongs into the system prompt?
2. Is it safe to put a password into it?
3. Why should you think of special cases?
4. Where do you write today's date?

## Answers

1. What is the same for all users: role, facts, tone, rules.
2. No. Users can get the text out.
3. The most problems come from unusual questions.
4. Into the message, so that the system prompt always stays the same.
