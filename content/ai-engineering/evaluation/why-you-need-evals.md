---
title: Why you need evals
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You change one word in the prompt. Is it better now? You try two questions, and it looks good. Three days later, a customer complains. With an **eval**, you would have known it after two minutes.

## Think of a driving test

The examiner does not ask: "Do you drive well?" They have a list: parking, right of way, looking over the shoulder. Everybody gets the same tasks, and at the end, there is a result. If you change something about your driving, you can take the test again and compare.

## What is an eval?

An **eval** (evaluation) is a test for AI: a list of tasks, a way of judging the answers, and a number at the end.

```text
50 questions  →  your app answers  →  each answer is judged  →  43 of 50 are good
```

## Why not a normal test?

You know tests like this one: `assert.equal(add(2, 3), 5)`. For AI, two things are different:

1. **There are many right answers.** "Yes, until 6 pm" and "We are open until 18:00" are both right.
2. **It is not always the same.** Ten times right does not mean that the eleventh time is right too.

So we do not ask "right or wrong?" for a single answer, but "**how often** is it good?" for many.

## What happens without evals

This is a true story that nearly every team has lived through:

1. The first version amazes everybody.
2. A user finds a mistake. You add a rule to the prompt.
3. Another user finds a mistake. One more rule.
4. After two months, there are 40 rules in it. Nobody dares to change anything, because nobody knows what will break.
5. A new, better and cheaper model comes out. You cannot change, because you cannot check whether everything still works.

With evals, steps 4 and 5 are easy.

## What do you measure?

Not "Is it good?" but several separate questions. For the assistant of Bean & Cup, for example:

| Question | How to check? |
| --- | --- |
| Is the answer right? | Compare with the right answer |
| Does it use only the handbook? | Check the quotes |
| Does it say "I don't know" if it does not know? | Questions without an answer |
| Is it at most three sentences? | Count, with code |
| Is it friendly? | A person or a model judges |
| How long does it take, and what does it cost? | Measure |

Each question gets its own number. If you mix them into one mark, you do not see what got worse.

## When is it good enough?

Decide this **before** you measure. Otherwise, any result looks good enough.

- Suggesting titles for photos: 80 % is fine. The user simply picks another one.
- Sorting emails: 95 %, and in case of doubt, a person.
- Recognising an emergency: as close as possible to 100 %, and rather one false alarm too many.

And compare it with **today**. If people get 90 % right, then 92 % is an improvement, even if it is not 100.

## The three levels

1. **By hand:** you read 20 answers. Always begin here! You will learn more than from any number.
2. **With code:** fast, free, exact. For everything that can be counted or compared.
3. **With a model as a judge:** for everything that needs understanding.

The next notes go through them one after the other.

## When do you run them?

- **After every change** to the prompt, the search, a tool or the model.
- **Before going live.**
- **Regularly with real questions** from everyday life, because people always ask differently from what you expect.

## Common mistakes

- **"I looked at it, it looks good."** With how many examples?
- **Starting only when there are problems.** Then you do not know how it was before.
- **Waiting for the perfect test with 1,000 cases.** 20 cases today are worth more than 1,000 next year.
- **Only testing what works.**

## Check yourself

1. Which three parts does an eval have?
2. Why is a normal `assert.equal` often not enough?
3. When do you decide what "good enough" is?
4. With what do you begin?

## Answers

1. A list of tasks, a way of judging, and a number as the result.
2. There are several right answers, and they are not the same each time.
3. Before you measure.
4. By reading 20 answers yourself.
