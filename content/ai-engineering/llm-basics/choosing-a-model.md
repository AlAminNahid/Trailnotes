---
title: Choosing a model
reviewed: 2027-01-01
reviewEveryMonths: 3
---

There are big, clever models and small, quick ones. The biggest is not always the best. You choose by the task.

## Think of vehicles

For a letter, you take the bicycle, and for a piano, the truck. With the truck, the letter would arrive too, but it would be slow, expensive and a bit silly.

## A family of models

Most providers have several sizes. With Claude, they look like this (January 2027, prices in dollars per million tokens):

| Model | Good for | Input | Output |
| --- | --- | --- | --- |
| **Haiku 5.5** `claude-haiku-5-5` | Simple, very many, very fast | 0.10 | 0.50 |
| **Sonnet 5.6** `claude-sonnet-5-6` | Everyday work | 2 | 10 |
| **Opus 5.6** `claude-opus-5-6` | Difficult tasks, programming, agents | 4 | 20 |
| **Fable 5.2** `claude-fable-5-2` | The most difficult ones | 8 | 40 |

(For Haiku, this applies to prompts of up to 100,000 tokens.)

**These numbers change often.** Always look at the current price list of your provider before you calculate.

In this roadmap, the examples use **Opus 5.6**. You need to change only one line to take a different one. For practising, Haiku is enough in most places and costs very little.

## Other providers

- **OpenAI** (GPT), **Google** (Gemini) and others: they work in the same way, over an API.
- **Open models**, such as Llama, Qwen, Mistral or Gemma: you can download them and run them yourself. More about this comes in *Open models and fine-tuning*.

## How do you choose?

Do not begin with the price. Begin with this order:

1. **Build it with a strong model.** If even that cannot do it, the task or the prompt is wrong. You find that out quickly.
2. **Collect 20 to 50 examples** with good answers.
3. **Try a smaller model** with the same examples. Is it good enough? Then take it.

Without examples, you are only guessing. In the group *Evaluation*, you learn how to do this properly.

## Four things to compare

| Question | Why? |
| --- | --- |
| How good is it at **my** task? | General rankings say little about your task |
| How fast is it? | In a chat, three seconds feel long |
| What does **one finished task** cost? | A cheap model that needs three attempts is not cheap |
| What happens to the data? | Where are they processed, and how long are they kept? |

The last one is important. Some of the newest models require that the provider keeps your requests for 30 days for safety checks. This is true for Opus 5.6 as well. If your company does not allow that, you need a different model or a different contract.

## Several models in one product

You may mix them. A small one sorts the incoming emails, and a big one writes the difficult answers. But begin with **one**. Each additional model makes testing harder.

## The name in one place

Models are replaced every few months. So write the name only **once** in your project:

```ts
export const MODEL = "claude-opus-5-6";
```

Old models are switched off at some time. Your provider announces that months before. Put it into your calendar, and test the new one with your examples before you change.

## Common mistakes

- **Choosing by a ranking on the internet.** Test with your own examples.
- **Starting with the cheapest** and then fighting for weeks with the prompt.
- **The name of the model in twenty files.**
- **Changing to a new model without testing.** "Newer" can be different, even if it is better.

## Check yourself

1. Why do you begin with a strong model?
2. How do you find out whether a smaller one is enough?
3. Why is the price per token not the whole truth?
4. Where does the name of the model belong?

## Answers

1. You find out quickly whether the task is possible at all.
2. With your own examples, tested on both.
3. What counts is the price of one finished task. A cheap model may need more attempts.
4. In one single place in the project.
