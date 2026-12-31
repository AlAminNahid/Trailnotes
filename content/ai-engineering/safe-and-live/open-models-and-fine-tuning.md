---
title: Open models and fine-tuning
reviewed: 2027-01-01
reviewEveryMonths: 3
---

"Can't we run our own model?" "Shouldn't we train it?" These two questions come up in every company. Here are honest answers, so that you do not spend three months on the wrong thing.

## Think of cooking at home and eating out

In a restaurant, you pay for each meal, and everything is done for you. At home, you decide yourself what goes into it, and nobody sees you eating. But you buy the stove, you wash up, and you must be able to cook.

## Open models

**Open models** (more exactly: *open-weight*) can be downloaded and run on your own computer. Well-known families are **Llama**, **Qwen**, **Mistral**, **Gemma** and **DeepSeek**.

| | Over an API | Your own operation |
| --- | --- | --- |
| Beginning | 10 minutes | Days to weeks |
| Cost | Per token | Computers, even if nobody asks |
| Data | Go to the provider | Stay with you |
| Quality | The strongest models | Good, usually behind the best |
| Works without internet | No | Yes |
| Who repairs it at night? | The provider | You |

**It is worth it** if your data must not leave the house, if it has to work without internet, or if you have a gigantic number of simple requests.

**It is usually not worth it** "to save money". A computer with a strong graphics card costs hundreds to thousands of euros a month, whether it is busy or not.

There is also a middle way: many services offer open models over an API, and big cloud providers such as AWS, Google and Microsoft run the well-known models in a region that you choose. With this, many data protection questions can already be solved.

## Trying it out

With **Ollama**, you run a small model on your laptop:

```bash
ollama run gemma3
```

Try the same questions as with Claude. You will quickly notice what works (short summaries, simple sorting) and what does not (long, tricky tasks).

Look at the **licence**. "Open" does not always mean "you may do anything with it".

## Fine-tuning

**Fine-tuning** means that you continue to train a finished model with hundreds or thousands of your own examples. Afterwards, it behaves a bit more in the way that you showed it.

What is it good for, and what is it not good for?

| Goal | Fine-tuning? | Better |
| --- | --- | --- |
| "It should know our products" | **No** | RAG |
| "It should know today's prices" | **No** | A tool |
| "It should answer in our style" | Perhaps | First 5 examples in the prompt |
| "It should always give back this format" | No | Structured output |
| "A small, cheap model should do one simple task as well as a big one" | **Yes** | |

Remember: **fine-tuning teaches behaviour, and not facts.**

## What it costs

Not so much the training itself, but everything around it:

- Hundreds of **good** examples, checked by hand. Bad examples make a bad model.
- An eval. Without it, you do not even notice whether it has become better.
- And in half a year, there is a new model that is better than your trained one. Then you begin again from the front. A good prompt simply moves along.

That is why the order is:

1. A better prompt
2. Examples in the prompt
3. RAG and tools
4. A stronger model
5. **Only then** fine-tuning

Very few teams really get to number 5.

## The wide field of small models

Not everything has to be a language model. For special tasks, there are small, fast specialists, many of them for free:

- **Embeddings:** you already used one yourself.
- **Recognising speech:** for example Whisper.
- **Sorting texts** into fixed categories: with some thousand examples, a small classic model can be faster and cheaper than any LLM.

## Staying flexible

Models change faster than your product. So:

- The name of the model is in **one** place.
- Your prompts and tests belong to you, and are in Git.
- Your eval decides about a change, and not the headline of the week.

Then a new model is not a problem, but a present.

## Common mistakes

- **Training to teach it facts.**
- **Your own operation, because "tokens are expensive",** without having calculated the computer and the working hours.
- **Fine-tuning without an eval.**
- **Not reading the licence.**

## Check yourself

1. When is it worth running a model yourself?
2. What does fine-tuning teach a model: facts or behaviour?
3. What do you try before fine-tuning?
4. How do you stay flexible?

## Answers

1. If the data must not leave the house, if there is no internet, or with a huge number of simple requests.
2. Behaviour. For facts, there is RAG.
3. A better prompt, examples, RAG, tools and a stronger model.
4. The model name in one place, your own prompts and tests, and an eval that decides.
