---
title: Understanding problem statements
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **problem statement** is the written description of a task. Understanding it means you can say exactly what goes in, what comes out, which rules apply and what happens in unusual cases, **before** you write any code.

A large share of wrong programs are correct solutions to a misread question.

## Read it in three passes

1. **For the story.** What is this about, in one sentence?
2. **For the facts.** Underline the inputs, the required output and every limit.
3. **For the traps.** Look for words that change the meaning.

| Word or phrase | Why it matters |
| --- | --- |
| "at least", "at most" | Is the limit itself included? |
| "greater than" | The limit is **not** included |
| "distinct", "unique" | Repeated values are not allowed, or must be counted once |
| "consecutive", "contiguous" | The items must be next to each other |
| "any one of", "all" | One answer, or every answer? |
| "non-negative" | Zero is allowed, unlike "positive" |

## Questions a good engineer asks

- What **type** are the inputs: whole numbers, decimals, text?
- What **range** can they take? Can they be negative, zero or huge?
- Can the input be **empty**?
- What should happen with **invalid** input?
- If there are **several** correct answers, which one is wanted?
- What is the exact **output format**?

## A worked example

> Print the largest of three numbers.

**Given:** three numbers. **Produce:** one number, the largest. **Questions:** can they be decimals? Can two be equal? Can they be negative?

Equal values are fine, because we print a value, not a position. Negative values are the real trap. A common first attempt starts with `largest = 0`, which fails when all three numbers are negative. Start with one of the inputs instead:

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = -8, b = -3, c = -3;
    int largest = a;              // start from a real input, not from 0
    if (b > largest) largest = b;
    if (c > largest) largest = c;
    cout << largest << endl;
    return 0;
}
```

```text
-3
```

## Turn examples into tests

Before coding, write a small table of inputs and the answers you expect:

| Input | Expected | What it checks |
| --- | --- | --- |
| `3 9 5` | `9` | The normal case |
| `7 7 2` | `7` | A tie |
| `-8 -3 -3` | `-3` | All negative |

Now "does it work?" has a clear answer. This habit grows into what professionals call **automated testing**.

## From experience

In real jobs, the statement is often a short message from a colleague or a client, and it is always missing something. Asking a good question early is a sign of skill, not of weakness. When nobody can answer, choose the safest option and write your assumption down where others will see it.

## Common mistakes

- **Skipping the examples.** They are the fastest check of your understanding.
- **Inventing rules** that are not in the statement.
- **Ignoring the output format.** `40` and `Total: 40` are not the same answer to an automatic checker.

## Check yourself

1. "Count the positive numbers in a list." Should `0` be counted?
2. "Find two different numbers that add up to 10." List three questions you would ask.
3. Write a test table with four rows for "print whether a person can vote".

## Answers

1. No. Zero is neither positive nor negative.
2. For example: are the numbers whole? What should happen if no pair exists? If several pairs exist, do you want one or all of them?
3. Assuming the voting age is 18:

   | Input | Expected | What it checks |
   | --- | --- | --- |
   | `30` | can vote | The normal case |
   | `10` | cannot vote | The other normal case |
   | `18` | can vote | The boundary |
   | `17` | cannot vote | Just below the boundary |
