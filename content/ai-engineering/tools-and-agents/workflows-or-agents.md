---
title: 'Workflow or agent?'
reviewed: 2027-01-01
reviewEveryMonths: 6
---

Everybody talks about agents. But very often, a simple, fixed sequence is better: cheaper, faster, and easier to test. Here you learn to choose.

## Think of a train and a taxi

A **train** goes on fixed rails. It always stops at the same stations, on time, cheaply. A **taxi** finds its own way and goes wherever you like. It is more flexible and more expensive, and now and then it takes a detour. From Berlin to Hamburg, you do not need a taxi.

- A **workflow** is the train. *Your code* decides on the steps.
- An **agent** is the taxi. *The model* decides on the steps.

## The same task in both ways

"Answer an email with a complaint."

**Workflow:**

```text
sort  →  fetch the order from the database  →  write a draft  →  check  →  to a person
```

Always these five steps. If something is wrong, you know at which station.

**Agent:**

```text
"Take care of this email. You have: search_orders, search_handbook, write_draft …"
```

It decides itself. Perhaps it looks up something that you did not think of. Perhaps it also forgets the most important thing.

## Comparison

| | Workflow | Agent |
| --- | --- | --- |
| Who decides on the steps? | Your code | The model |
| Cost and time | Predictable | Different each time |
| Testing | Each step on its own | Difficult |
| Surprises | Few | Good ones and bad ones |
| Good for | Tasks that always run in the same way | Tasks in which the way is not known in advance |

## The staircase

Begin at the bottom. Go one step up only when the lower one is **demonstrably** not enough:

1. **Normal code**, without AI
2. **One call** with a good prompt
3. **One call with search** (RAG) or with one tool
4. **A workflow** of several calls
5. **An agent**
6. **Several agents**

Most useful products are on steps 2 to 4. That is not a weakness. It is good engineering.

## Four questions before you build an agent

1. **Is the way really unknown?** If you can write down the steps, write them down as code.
2. **Is it worth it?** An agent can cost 10 to 50 times as much as a single call.
3. **Can the model do this kind of task?** Try each step by hand first.
4. **Are mistakes noticed and can they be repaired?** By a test, a check, or a person?

If one answer is "no", take a workflow.

Programming is such a good field for agents because question 4 is so easy there: the tests show immediately whether it works.

## A mixture is often best

A fixed workflow, and only **one** station in it is a small agent:

```text
sort (1 call)  →  research (small agent, only reading tools)  →  draft (1 call)  →  person
```

So you have flexibility where you need it, and rails everywhere else.

## Several agents?

"One agent researches, one writes, one checks." This sounds convincing, like a team. But:

- Each one sees only a part. What one of them knows, the others do not.
- It costs several times as much.
- When searching for a mistake, you read five conversations.

It is worth it above all if there are **many independent parts** that can run at the same time, such as "Research these 20 companies". Then each helper has a clean desk and gives back only a short result.

Begin with one agent. Usually it stays at that.

## Common mistakes

- **Building an agent because the word sounds good.**
- **Five agents for a task that takes one prompt.**
- **An agent without a stop button and without a limit.**
- **Pressing something really open into rails.** A workflow with 40 branches is a sign that an agent might be the better solution.

## Check yourself

1. Who decides on the next step in a workflow, and who in an agent?
2. You can write down the steps in advance. What do you take?
3. Why are agents harder to test?
4. When are several agents worth it?

## Answers

1. In a workflow, your code does. In an agent, the model does.
2. A workflow.
3. They take a different way each time.
4. When there are many independent parts that can run at the same time.
