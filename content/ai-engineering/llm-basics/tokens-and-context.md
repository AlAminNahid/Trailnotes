---
title: Tokens and the context window
reviewed: 2027-01-01
reviewEveryMonths: 6
---

A model does not read letters and not words either. It reads **tokens**. You pay by tokens, and there is room for only a certain number of them.

## Think of building bricks

A long word consists of several bricks, and a short one is a single brick. The model gets a box of bricks. It does not matter to it what is written on the packaging. It counts bricks.

## What is a token?

A token is a small piece of text. Often it is a word, sometimes only a part of one:

```text
"I like coffee."      →  I | like | coffee | .
"cappuccinos"         →  capp | uccin | os
```

(This is only to show the idea. Each model cuts it differently.)

A rough rule for English: **100 tokens are about 60 to 75 words.** Other languages and program code need more.

## Counting

Do not guess, ask. There is a free call for it:

```ts
// count.ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const result = await client.messages.countTokens({
  model: "claude-opus-5-6",
  messages: [{ role: "user", content: "Which coffee do you recommend in the morning?" }],
});
console.log(result.input_tokens);
```

(How to set this up comes in *Your first call*.)

Do not use counting tools from another provider. They cut differently, and your number would be wrong.

## Input and output

You pay for both, and **output is more expensive**, usually about five times:

| | What is it? |
| --- | --- |
| **Input** | Everything you send: rules, history, documents, the question |
| **Output** | Everything the model writes, including its thinking |

Prices are given per **million** tokens. An example with 4 dollars for input and 20 for output:

```text
Question with 1,000 tokens:   1,000 / 1,000,000 × $4   =  $0.004
Answer with 500 tokens:         500 / 1,000,000 × $20  =  $0.010
                                                          -------
                                                          $0.014
```

One cent and a half. That sounds like nothing. With 100,000 questions a month, it is 1,400 dollars.

## The context window

The **context window** is everything that the model can see at once: rules, history, documents, question **and** its answer. Think of a desk: what is not on it, the model does not know.

The big models today have room for **1 million tokens**. That is several thick books.

## Is more always better?

No! Even if everything fits:

- **It costs.** With each question, you pay for the whole desk again.
- **It takes longer.**
- **It gets less exact.** On a messy desk, you overlook things. A model does too.

So the art is: **give it exactly what it needs for this task, and nothing else.** This is sometimes called *context engineering*. You will meet it again with RAG and with agents.

## A chat grows and grows

Remember: the model has no memory, so the whole conversation is sent each time.

```text
Question 1:  sends        100 tokens
Question 2:  sends        700
Question 3:  sends      1,500
…
Question 50: sends     60,000
```

A long chat gets more expensive with each question. In *Conversations*, you will see what you can do about it.

## `max_tokens`: the emergency brake

With each call, you say how long the answer may be **at most**. If the limit is reached, the answer simply breaks off in the middle of a sentence. So `max_tokens` is not a wish for the length. Write that in the prompt: "Answer in two sentences."

Its thinking counts too. So do not set the limit too low.

## Common mistakes

- **Sending the whole manual with each question.**
- **Setting `max_tokens` to 100 to get a short answer.** Then you get a cut-off one.
- **Forgetting the output in the calculation.** It is often the bigger part.
- **Counting words and calling them tokens.**

## Check yourself

1. What is a token?
2. What belongs into the context window?
3. Why does a long chat get more expensive with each question?
4. How do you get a short answer?

## Answers

1. A small piece of text, a word or a part of one.
2. Everything the model sees: rules, history, documents, the question and its answer.
3. With each question, the whole history is sent again.
4. You ask for it in the prompt. `max_tokens` would only cut it off.
