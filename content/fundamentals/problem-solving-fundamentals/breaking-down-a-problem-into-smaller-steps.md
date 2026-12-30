---
title: Breaking down a problem into smaller steps
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Decomposition** means splitting a large problem into smaller problems until each one is simple enough to solve directly. It is probably the most valuable skill in software engineering, because no one can hold a whole large system in their head at once.

## Think of planning a journey

"Go on holiday" is too big to act on. "Choose a place", "book the ticket", "pack" and "get to the airport" are not. "Pack" can be split again into clothes, documents and chargers. You stop splitting when the next action is obvious.

## What a good step looks like

- **It does one thing.** "Add up the prices" is good. "Handle the order" is not.
- **It has a clear result** that you can check.
- **It gets what it needs** from the input or from an earlier step.

## Top-down design

Start with the whole task and keep refining:

```text
Produce a shop bill
├── Collect the item prices
├── Calculate the amount to pay
│   ├── Add the prices to get the subtotal
│   ├── Work out the discount
│   └── Subtract the discount
└── Show the bill
```

The opposite direction, **bottom-up**, builds small useful pieces first and then combines them. Real work usually mixes the two.

## From steps to code

> Add up the prices of an order. If the subtotal is over 100, give 10% off. Print the final price.

```cpp
#include <iostream>
using namespace std;

int main() {
    double a = 60, b = 70;               // 1. collect the prices
    double subtotal = a + b;             // 2. add them
    double discount = 0;
    if (subtotal > 100) {                // 3. work out the discount
        discount = subtotal * 0.10;
    }
    double total = subtotal - discount;  // 4. subtract it
    cout << total << endl;               // 5. show the result
    return 0;
}
```

```text
117
```

The code reads almost like the list of steps. That is the goal.

## Going deeper: steps become functions

Once you learn functions, each branch of the tree can become a named piece of code:

```cpp
#include <iostream>
using namespace std;

double discountFor(double subtotal) {
    return subtotal > 100 ? subtotal * 0.10 : 0;
}

int main() {
    double subtotal = 60 + 70;
    cout << subtotal - discountFor(subtotal) << endl;
    return 0;
}
```

```text
117
```

Now the discount rule lives in **one place**. You can test it alone and change it without touching the rest.

## Three ways to split

- **By time:** what happens first, second, third?
- **By case:** what is different for a member and a guest?
- **By data:** can I solve it for one item, then repeat for all?

## From experience

Do not build everything and then test it. Finish one small step, run it, check it, and move on. When something breaks, you know the fault is in the last few lines you wrote. This rhythm is the difference between steady progress and a long night of guessing.

## Common mistakes

- **Steps that are still big.** "Process the data" hides all the difficulty.
- **Splitting into tiny trivia.** A step for every keystroke helps nobody.
- **Forgetting a branch.** What happens when the subtotal is exactly 100?

## Check yourself

1. Break down "find the average mark of a class" into steps.
2. In the shop example, what does a subtotal of exactly `100` pay? Is that what the statement said?
3. Draw a top-down tree for a program that runs a simple quiz.

## Answers

1. Read the marks, add them up, count them, check that the count is not zero, divide the total by the count, show the result.
2. It pays the full `100`. The statement says "over 100", so exactly 100 gets no discount. The code matches, because it uses `>`.
3. One possible tree:

   ```text
   Run a quiz
   ├── Load the questions
   ├── For each question
   │   ├── Show it
   │   ├── Read the answer
   │   └── Check it and update the score
   └── Show the final score
   ```
