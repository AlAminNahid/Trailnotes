---
title: How an LLM works
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You do not need the mathematics, but you need the right picture in your head. Then you understand why a model is so good at some things, and why it sometimes tells you nonsense with great confidence.

## Think of the keyboard on your phone

You type "See you", and the phone suggests "tomorrow". It has learned which word often comes next. A language model does the same, only with an unbelievably better feeling for what fits.

## One piece after the other

A model has one basic skill: it reads a text and says **what comes next**. It adds this piece to the text and asks again. And again.

```text
The capital of France is        →  Paris
The capital of France is Paris  →  .
The capital of France is Paris. →  (end)
```

That is why the answers appear bit by bit on the screen. The model does not first think out the whole answer and then send it. It is written piece by piece.

## How did it learn this?

In three steps:

1. **Reading.** It gets a gigantic amount of text and practises guessing the next piece. To guess well, it must learn grammar, facts and how arguments work.
2. **Learning to help.** People and other models show it what a good answer looks like: helpful, honest, polite.
3. **Practising.** It solves tasks, and good solutions are rewarded.

After that, it is **finished**. When you use it, it does *not* go on learning. What you write today, it does not know tomorrow.

## It chooses, and does not look up

For the next piece, there are always several candidates, each with a probability:

```text
My favourite drink is …
   coffee   31 %
   tea      22 %
   water    12 %
   …
```

The model does not always take the first one. So you get a different answer when you ask twice.

(In older tutorials, you find a setting called `temperature` for this. The current version of the Claude API does not accept it any more. You steer with a good prompt.)

## Three things that follow from this

**1. It has no memory.** Each call begins from zero. If a chat "remembers" what you said, then only because the program sends the whole conversation again each time.

**2. It knows nothing about today.** Its knowledge ends on the day on which the training data were collected. It does not know your prices, your customers or the news, unless you tell it.

**3. It writes what *sounds* right.** Mostly that is also true. But if it does not know something, a likely sentence can be a wrong one. This is called a **hallucination**.

## "But it can think!"

Newer models write for themselves before they answer: "First I calculate this, then that …" This is called **thinking** or *reasoning*. It really helps with difficult tasks, because each step is there as a basis for the next one. You will learn to control it in *Thinking and effort*.

## Does it understand anything?

People argue about that. For your work, another question is more useful: **"How often does it do this task right?"** You can measure that, and later you will.

## Common mistakes

- **Believing it is a database.** It does not look anything up. It writes.
- **Believing it learns from your chat.** It does not, during use.
- **Asking "Are you sure?" and trusting the answer.** It then writes what fits this question. It is not a check.

## Check yourself

1. What is the basic skill of a language model?
2. Why do you get different answers to the same question?
3. Why does the model not know your price list?
4. What is a hallucination?

## Answers

1. It says which piece of text comes next.
2. It chooses among several likely pieces, and not always the same one.
3. It was not in its training data. You must send it along.
4. A sentence that sounds right, but is wrong.
