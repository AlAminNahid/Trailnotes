---
title: Introduction to loops
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **loop** repeats a block of code while a condition holds. It is where computers show their real strength: doing something a million times without getting tired or careless.

## Why we need them

To print 1 to 1000 without a loop you would write a thousand lines. With a loop, you write a few, and changing 1000 to a million changes one number.

## The parts of every loop

1. **Initialization:** where you start.
2. **Condition:** whether to continue.
3. **Body:** the work.
4. **Update:** the change that moves you toward stopping.

If the update is missing or wrong, the loop never ends.

```cpp
#include <iostream>
using namespace std;

int main() {
    int i = 1;                 // initialization
    while (i <= 3) {           // condition
        cout << "Round " << i << endl;   // body
        i++;                   // update
    }
    cout << "Done" << endl;
    return 0;
}
```

```text
Round 1
Round 2
Round 3
Done
```

## Trace it

| Check | `i` | `i <= 3` | Action |
| --- | --- | --- | --- |
| 1 | 1 | true | print, `i` becomes 2 |
| 2 | 2 | true | print, `i` becomes 3 |
| 3 | 3 | true | print, `i` becomes 4 |
| 4 | 4 | false | leave the loop |

The body runs 3 times, but the condition is checked **4** times. Each pass is called an **iteration**.

## The for loop

The same logic with the three controls on one line:

```cpp
for (int i = 1; i <= 3; i++) {
    cout << "Round " << i << endl;
}
```

## Going deeper: the loop invariant

A powerful way to check a loop is to find a statement that is true **every time** the condition is checked. When summing, it might be "`sum` holds the total of all numbers before `i`". If that stays true and the loop ends, the answer must be right. This is how programmers reason about correctness without running every case.

## From experience

Before running a new loop, check three cases in your head: **zero** iterations, **one** iteration and the **last** one. Most loop bugs live there.

## Common mistakes

- **No update**, so it loops forever. Press `Ctrl + C` to stop a stuck program.
- **A condition that is false at the start**, so nothing runs.
- **A semicolon after the loop header**, which gives it an empty body.

## Check yourself

1. Print the even numbers from 2 to 20.
2. Print a countdown from 10 to 1.
3. How many times is the condition checked in `for (int i = 0; i < 5; i++)`?

## Answers

1. `for (int i = 2; i <= 20; i += 2) cout << i << " ";`
2. `for (int i = 10; i >= 1; i--) cout << i << " ";`
3. Six times: five checks are true, and the sixth is false and ends the loop.
