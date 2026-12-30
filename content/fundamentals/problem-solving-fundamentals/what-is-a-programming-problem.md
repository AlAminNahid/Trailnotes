---
title: What is a programming problem?
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **programming problem** is a task stated precisely enough that it can be solved by a fixed series of steps. It says what you start with, what you must produce, and what rules the answer has to follow.

Programming is mostly problem solving. The language is only how you express the solution once you have found it.

## The anatomy of a problem

| Part | Question it answers | Example: a shop bill |
| --- | --- | --- |
| **Input** | What am I given? | Three prices: `10`, `25`, `5` |
| **Output** | What must I produce? | The total: `40` |
| **Constraints** | What limits apply? | Prices are whole numbers, never negative |
| **Edge cases** | What unusual situations can happen? | All prices are `0` |

A wish such as "make the shop software better" has none of these, so it cannot be solved yet. "Show the total of the items in the basket" can.

## Algorithm: the heart of the solution

An **algorithm** is a clear, ordered, finite set of steps that solves a problem. Three words in that sentence matter:

- **Clear:** no step can be read two ways.
- **Ordered:** you know what comes first and what comes next.
- **Finite:** it always finishes.

One problem can have many algorithms. To add the numbers from 1 to 100 you could add them one at a time (99 additions), or use the formula `n * (n + 1) / 2` (three operations). Both give `5050`. One does far less work.

## A worked solution

> A shop sells three items. Find the total price.

The algorithm: take the three prices, add them, show the sum.

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 25, c = 5;   // input
    int total = a + b + c;       // process
    cout << total << endl;       // output
    return 0;
}
```

```text
40
```

## A method you can reuse

This four-stage method, made famous by the mathematician George Pólya, works for tiny exercises and for large systems:

1. **Understand** the problem. Restate it in your own words.
2. **Plan** a solution. Solve an example by hand and watch what you do.
3. **Carry out** the plan in code.
4. **Look back.** Test it, including unusual inputs, and ask whether it can be simpler.

## From experience

When you are stuck, you are usually stuck on stage 1 or 2, not on the code. Go back and work a small example on paper. If you cannot solve it by hand, you cannot yet tell a computer how to solve it.

And first make it **correct**, then make it **clear**, and only then make it **fast** if you need to.

## Common mistakes

- **Coding before understanding.** You end up solving a different problem, very carefully.
- **Testing only the friendly case.** Try zero, one, a very large value and the awkward ones.
- **Trying to solve everything at once.** Solve a smaller version first, then grow it.

## Check yourself

1. For "check whether a number is even", write the input, output, constraints and one edge case.
2. Write the algorithm for it in plain sentences.
3. Think of a second algorithm for "find the sum of 1 to n". Which does less work when `n` is one million?

## Answers

1. Input: one whole number. Output: "even" or "odd". Constraint: it must be a whole number. Edge case: `0`, which is even.
2. Divide the number by 2 and look at the remainder. If the remainder is 0, the number is even. Otherwise it is odd.
3. Use the formula `n * (n + 1) / 2`. It takes three operations for any `n`, while adding one by one takes about a million steps.
