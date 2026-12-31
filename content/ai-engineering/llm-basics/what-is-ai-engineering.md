---
title: 'What is AI engineering?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

You do not have to be a researcher to build with AI. An **AI engineer** takes a finished model and builds a useful product with it. This is mostly normal programming, with one unusual ingredient.

## Think of a restaurant and a farm

A farmer grows tomatoes for months. A cook takes the tomatoes and makes a meal from them. The cook does not have to know how to breed a tomato. But they must know exactly what it tastes like, when it is bad, and what it goes with.

- The **farmer** is the researcher who trains a model.
- The **cook** is you.

## Three jobs that people mix up

| Job | What do they do? | What do they need? |
| --- | --- | --- |
| **ML researcher** | Invents and trains models | A lot of mathematics, a lot of computers |
| **Data scientist** | Finds answers in data | Statistics |
| **AI engineer** | Builds products with finished models | Programming, testing, care |

## What is an LLM?

**LLM** means *large language model*. It is a program that has read an enormous amount of text and can now continue, answer, summarise and translate text. Claude, GPT and Gemini are LLMs.

You use one over the internet, through an **API**: you send text, and you get text back.

## What is different from normal programming?

Look at these two functions:

```ts
add(2, 3);                       // always 5
summarise("A long article …");   // different each time
```

| Normal code | A language model |
| --- | --- |
| The same input gives the same output | The answer can be different each time |
| It is right or wrong | It is good, not so good, or wrong |
| If it breaks, you get an error | If it is wrong, it sounds just as sure |
| Costs nearly nothing per call | Each call costs money and time |

This is why AI engineering has its own methods. The hard part is not the first call. That takes ten minutes. The hard part is to make it **reliable**.

## What is it good for?

**Good:**

- Understanding and sorting text: "Is this a complaint?"
- Pulling out facts: name, date and amount from an email
- Summarising, translating, rewriting
- Answering questions about your own documents
- Doing tasks in several steps with tools

**Better without AI:**

- Adding numbers, sorting lists, checking a password
- Everything that a few lines of normal code can do exactly
- Decisions in which a mistake is terrible and nobody checks

A good rule: **use normal code where you can, and a model where you must.**

## What this roadmap teaches

1. **LLM Basics:** how it works, and your first call.
2. **Prompting:** saying clearly what you want.
3. **Building with the API:** chat, data, images, costs.
4. **RAG:** answers from your own documents.
5. **Tools and Agents:** the model does something.
6. **Evaluation:** how do you know that it is good?
7. **Safe and Live:** attacks, privacy, speed, monitoring.

The examples are in TypeScript and use **Claude** from Anthropic, so that you learn one thing properly. The ideas are the same with every other provider.

The answers of the model that you see in the notes are **examples** that show what an answer can look like. Yours will be different. When something is a real measured result, the note says so.

## Common mistakes

- **Taking AI for a task that an `if` can do.**
- **Showing a nice demo and thinking that you are finished.** Ten good answers do not prove a thousand.
- **Waiting until you understand the mathematics.** You can start today.

## Check yourself

1. What does an AI engineer do, in one sentence?
2. What does LLM mean?
3. Why can you not test an LLM like the function `add`?
4. Should you use an LLM to add up an invoice?

## Answers

1. They build useful products with finished models.
2. Large language model.
3. The answer can be different each time, and there is often more than one good answer.
4. No. Normal code does it exactly, fast and for free. A model could *read* the invoice, but your code adds it up.
