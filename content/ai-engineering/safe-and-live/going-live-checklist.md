---
title: Going live
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Your assistant works on your computer. Between that and real users, there is a list. Go through it calmly. Each point has already ruined somebody's weekend.

## Think of a pilot before take-off

They have flown a thousand times. And yet, they go through the list each time: fuel, flaps, doors. Not because they are bad, but because people forget things.

## Before the start

### Quality

- [ ] There is a test set with at least 50 cases, including nasty ones.
- [ ] You decided **before** measuring what "good enough" is, and it is reached.
- [ ] You have read at least 50 answers completely.
- [ ] Somebody who did not build it has played with it for an hour.

### Safety

- [ ] The key is only on the server, and it is a **different** one from the one on your laptop.
- [ ] Each tool has only the rights that it needs. The user comes from the login.
- [ ] What cannot be undone needs a person.
- [ ] Attacks are part of the test set.
- [ ] AI texts are never shown as HTML.

### Money

- [ ] A monthly limit at the provider.
- [ ] A limit per user and per hour.
- [ ] An alarm for unusual costs.
- [ ] You know what **one finished task** costs, and have calculated it for the expected number of users.

### Failures

- [ ] What does the user see if the provider does not answer?
- [ ] `max_tokens`, `refusal` and errors in the shape are handled.
- [ ] Agents have a maximum number of steps.
- [ ] There is a switch to turn the AI off, and you have tried it out.

### People

- [ ] It says clearly that an AI is answering.
- [ ] There is a way to a person.
- [ ] The privacy policy is right.
- [ ] It works with the keyboard and with a screen reader.

## Not for everybody at once

Do not open the door for everybody on the first day:

1. **The team** (1 week). They find the stupid mistakes.
2. **In secret** (1 week): the AI answers, but nobody sees it. You compare it with what people really answered. This is called *shadow mode*. It is the safest test there is.
3. **5 %** of the guests. Look at each conversation.
4. **25 %**, then **everybody**.

At each stage, the question is: are the numbers from the test right in real life too? If not, stop and look.

You can choose the 5 % so that each person always sees the same thing:

```ts
// rollout.ts
import { createHash } from "node:crypto";

export function isIncluded(userId: string, percent: number): boolean {
  const number = createHash("sha256").update(`assistant:${userId}`).digest().readUInt32BE(0) % 100;
  return number < percent;
}

const users = Array.from({ length: 10_000 }, (_, i) => `user-${i}`);
for (const percent of [5, 25, 100]) {
  console.log(`${percent} % planned, really ${(users.filter((user) => isIncluded(user, percent)).length / 100).toFixed(1)} %`);
}
console.log("Always the same:", isIncluded("mina", 25) === isIncluded("mina", 25));
console.log("Who is in at 5 % stays in:", users.filter((u) => isIncluded(u, 5)).every((u) => isIncluded(u, 25)));
```

```text
5 % planned, really 4.9 %
25 % planned, really 25.5 %
100 % planned, really 100.0 %
Always the same: true
Who is in at 5 % stays in: true
```

From the user's id, a fixed number between 0 and 99 is calculated. So nobody jumps back and forth.

## Changing something later

A new prompt is a new version of your product. So do the same with it as at the start:

1. The eval runs. Nothing important is broken.
2. First for 5 %.
3. Compare: quality, cost, time.
4. For everybody. And the old version stays ready, so that you can go back in one minute.

The same is true for a **new model**. Your provider announces months in advance when an old one is switched off. Put the date into your calendar.

## The first day

Clear your diary. Sit down, and **read real conversations**. You will see questions that you would never have thought of. Write down the ten most surprising ones. These are your next test cases.

## The first week

- Which questions come most often? Does one of them deserve a fixed answer without AI?
- What do people ask that is not in your documents?
- Where do they give up?

## You are an AI engineer now

You have learned a lot: how a model works, how to talk to it, how to give it knowledge and hands, how to measure it, and how to protect people from its mistakes.

The names of the models will change, even this year. What stays:

- **Clear tasks** beat clever tricks.
- **Measure, do not guess.**
- **Simple first.**
- **The important rules are in your code,** and not in the prompt.
- **A person is responsible.**

## Common mistakes

- **For everybody at once, on a Friday afternoon.**
- **No way back.**
- **Looking at the statistics and not at the conversations.**
- **Thinking that it is finished now.**

## Check yourself

1. What is shadow mode?
2. Why do you not start with everybody at once?
3. What do you need so that you can go back quickly?
4. What do you do on the first day?

## Answers

1. The AI answers in secret, and you compare it with the real answers, without a user seeing it.
2. Mistakes then hit only a few, and you notice them in time.
3. The old version, still ready, and a switch.
4. Read real conversations.
