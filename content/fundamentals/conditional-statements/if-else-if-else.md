---
title: if, else if, else
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **conditional statement** runs code only when a condition holds. It is how a program makes decisions. Without it, every run would do exactly the same thing.

## The three forms

```cpp
if (condition) {
    // runs when the condition is true
}
```

```cpp
if (condition) {
    // true
} else {
    // false
}
```

```cpp
if (first) {
    // ...
} else if (second) {
    // first was false, second is true
} else {
    // nothing above was true
}
```

In a chain, conditions are checked **from the top**, and **only the first true block runs**.

## A grading example

```cpp
#include <iostream>
using namespace std;

int main() {
    int mark = 72;

    if (mark >= 80) {
        cout << "A" << endl;
    } else if (mark >= 60) {
        cout << "B" << endl;
    } else if (mark >= 40) {
        cout << "C" << endl;
    } else {
        cout << "F" << endl;
    }
    return 0;
}
```

```text
B
```

Each branch already knows the ones above failed, so `mark >= 60` also means "below 80".

## Order matters

If `mark >= 40` came first, a mark of 95 would get a C. In a chain, put the **strictest** condition first.

## Chain or separate ifs?

- **One chain:** the choices exclude each other. At most one runs.
- **Separate `if`s:** each question is independent. Several may run.

## Guard clauses: avoid deep nesting

Nested conditions drift to the right and become hard to follow. Handle the failures first and leave:

```cpp
#include <iostream>
using namespace std;

void buy(int age, int money) {
    if (age < 18)   { cout << "Too young" << endl; return; }
    if (money < 50) { cout << "Not enough money" << endl; return; }
    cout << "Ticket sold" << endl;      // the normal path, not indented
}

int main() {
    buy(15, 100);
    buy(20, 10);
    buy(20, 100);
    return 0;
}
```

```text
Too young
Not enough money
Ticket sold
```

## Braces

Without braces, only the **next single statement** belongs to the `if`:

```cpp
if (loggedOut)
    showMessage();
    deleteData();      // always runs, despite the indentation
```

Always use braces. Apple's well known "goto fail" security bug came from exactly this kind of mistake.

## Common mistakes

- **`=` instead of `==`.**
- **A semicolon after the condition:** `if (x > 0);` does nothing, and the block then always runs.
- **Wrong order** in a chain.
- **Forgetting the boundary value.**

## Check yourself

1. Print whether a number is positive, negative or zero.
2. What is wrong with checking `mark >= 40` before `mark >= 80`?
3. Write a leap year check: divisible by 4, except centuries, unless divisible by 400.

## Answers

1. Three branches cover every number:

   ```cpp
   int n = -4;
   if (n > 0) cout << "Positive" << endl;
   else if (n < 0) cout << "Negative" << endl;
   else cout << "Zero" << endl;
   ```

2. A mark of 95 also satisfies `mark >= 40`, so the first block runs and the higher grade is never reached.
3. `bool isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;`
