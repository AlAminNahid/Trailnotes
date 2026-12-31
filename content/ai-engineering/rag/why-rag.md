---
title: 'What is RAG, and why?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

"How many days of holiday do I have?" The model cannot know that. It is in **your** handbook. RAG means: first look up the right place, and then let the model answer with it.

## Think of an open-book exam

In a normal exam, you must know everything by heart. If you do not know something, you guess. In an open-book exam, you may look into the book. You search for the right page, read it, and answer in your own words. That is much more reliable.

## What the letters mean

**RAG** is *retrieval-augmented generation*:

1. **Retrieval:** fetch the right pieces of text.
2. **Augmented:** put them into the prompt.
3. **Generation:** let the model write the answer.

```text
Question ──▶ search in your documents ──▶ 3 best pieces
                                              │
                     prompt = rules + pieces + question
                                              │
                                              ▼
                                     answer with sources
```

The model learns **nothing** by this. It only gets the right page opened in front of it for this one question.

## Why not simply send everything?

A question that you really should ask! If your handbook has 30 pages, **send all of it.** With prompt caching, this is cheap, and you need no RAG at all. It is simpler, and often even better, because nothing can be overlooked.

RAG is worth it if:

- you have **too much text**: hundreds or thousands of documents,
- it **changes often**,
- **not everybody may see everything**: then the search fetches only what this person may read,
- or it would be too slow and too expensive to send everything each time.

As a rule of thumb: up to about 100 pages, first try to send everything.

## Why not train the model with it?

You often hear: "We train our own model with our documents." For *facts*, this is nearly always the wrong way:

| | Training (fine-tuning) | RAG |
| --- | --- | --- |
| A price changes | Train again | Change one line in the document |
| "Where is that written?" | It cannot say | It names the source |
| Delete a document | Hardly possible | Delete it, done |
| Different rights for each user | Not possible | Filter in the search |

## The two halves

A RAG system has two parts, and **the search is the more important one**:

- **Before**, once per document: cut it up, and store it so that it can be found.
- **With each question:** search, build the prompt, answer.

If the search finds the wrong piece, even the best model cannot give a right answer. In practice, most bad RAG answers are really **search errors**. So look there first.

## What you build in this group

1. Texts become numbers: *Embeddings*
2. Cutting documents into pieces
3. Searching with PostgreSQL
4. Answering with sources
5. Searching better
6. Measuring how good the search is

Everything runs on your own computer. For the search, you need no key and pay nothing.

## Common mistakes

- **RAG for 20 pages.** Just send them.
- **Improving the prompt for weeks, although the search is the problem.**
- **Putting bad documents in.** If the handbook contradicts itself, the answers do too.

## Check yourself

1. What does RAG do before the model answers?
2. Does the model learn your documents?
3. When do you not need RAG?
4. An answer is wrong. Where do you look first?

## Answers

1. It searches for the right pieces of text and puts them into the prompt.
2. No. It only sees them for this one question.
3. If all the text is small enough to be sent along each time.
4. In the search: did it find the right piece at all?
