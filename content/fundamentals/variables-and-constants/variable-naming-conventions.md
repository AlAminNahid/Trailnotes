---
title: Variable naming conventions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A name is the first piece of documentation your code has. There are **rules**, which the compiler enforces, and **conventions**, which make code pleasant to read.

## The rules

- Letters, digits and underscore `_` only.
- The first character cannot be a digit.
- No spaces or hyphens.
- Not a **keyword** such as `int`, `class`, `return` or `if`.
- **Case sensitive**: `age`, `Age` and `AGE` are three names.

Also avoid names that start with an underscore followed by a capital letter, and names containing a double underscore. These are reserved for the compiler and its libraries.

## The common styles

| Style | Example | Often used for |
| --- | --- | --- |
| `camelCase` | `totalPrice` | Variables and functions |
| `snake_case` | `total_price` | Variables and functions (standard library style) |
| `PascalCase` | `BankAccount` | Types and classes |
| `UPPER_SNAKE_CASE` | `MAX_USERS` | Constants |

C++ has no single official style. **Follow the style of the project you are in.** Consistency matters more than which style it is.

## What makes a name good

- **It says what the value means**, not what type it is: `studentCount`, not `intNumber`.
- **It includes units when they matter:** `timeoutSeconds`, `priceInCents`. Unit confusion causes real, expensive bugs.
- **A yes or no value reads like a question:** `isActive`, `hasPermission`, `canEdit`.
- **A collection is plural:** `prices`, `students`.
- **Its length fits its reach.** `i` is fine for a three line loop. Something used across a large file needs a fuller name.

## Before and after

```cpp
double d = p * q * (1 - r);
```

```cpp
double amountDue = unitPrice * quantity * (1 - discountRate);
```

Both do the same thing. Only the second one explains itself. A complete version:

```cpp
#include <iostream>
using namespace std;

int main() {
    const double DISCOUNT_RATE = 0.10;
    double unitPrice = 20;
    int quantity = 3;
    bool isMember = true;

    double amountDue = unitPrice * quantity;
    if (isMember) {
        amountDue = amountDue * (1 - DISCOUNT_RATE);
    }
    cout << amountDue << endl;
    return 0;
}
```

```text
54
```

## From experience

If you struggle to name something, you often do not yet understand what it is for. Treat that as a signal to think, not to type `temp2`. And when the meaning of a value changes, rename it. Modern editors rename every use safely in one step.

## Common mistakes

- **Meaningless names:** `a`, `x1`, `data`, `stuff`.
- **Look-alike characters:** `l`, `1`, `O`, `0`.
- **Misleading names:** a `userList` that holds one user is worse than a vague name.
- **Mixed styles** in one file.

## Check yourself

1. Which are valid: `ticket price`, `ticketPrice`, `1price`, `price_2`, `class`?
2. Improve these names: `int n; // number of students`, `bool flag; // user logged in`.
3. Why is `delaySeconds` better than `delay`?

## Answers

1. `ticketPrice` and `price_2` are valid. `ticket price` has a space, `1price` starts with a digit, and `class` is a keyword.
2. `studentCount` and `isLoggedIn`.
3. It states the unit, so nobody passes milliseconds by mistake.
