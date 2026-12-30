---
title: Boolean (bool)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A `bool` has exactly two values: `true` and `false`. It represents the answer to a yes or no question. The name honours George Boole, who developed the algebra of logic.

Every decision a program makes comes down to a boolean.

## Where booleans come from

Mostly from **comparisons**:

```cpp
#include <iostream>
using namespace std;

int main() {
    int age = 20;
    bool isAdult = age >= 18;
    bool isTeen = age >= 13 && age <= 19;   // && means "and"

    cout << isAdult << " " << isTeen << endl;
    cout << boolalpha << isAdult << " " << isTeen << endl;
    return 0;
}
```

```text
1 0
true false
```

Internally `true` converts to `1` and `false` to `0`. `boolalpha` makes `cout` show words.

## Numbers as conditions

Where a condition is expected, zero counts as `false` and **any other number** counts as `true`, including negative ones. Pointers work the same way: a null pointer is `false`.

## Write them well

Name a boolean as a question that reads naturally: `isEmpty`, `hasPaid`, `canDelete`. Prefer positive names. `if (!isNotReady)` forces the reader to untangle two negatives.

Do not compare a boolean with `true` or `false`:

```cpp
if (isReady == true)   // noisy
if (isReady)           // clear
if (!isReady)          // "if not ready"
```

And do not use `if` just to produce a boolean:

```cpp
bool passed;
if (mark >= 40) passed = true;
else passed = false;

bool passedAlso = mark >= 40;   // the same thing
```

## Going deeper: flags

A boolean that records that something happened is called a **flag**. This example looks ahead to arrays and loops, which have their own groups later. For now, read `for (int n : numbers)` as "for each number in the list":

```cpp
#include <iostream>
using namespace std;

int main() {
    int numbers[] = {3, 8, 5};
    bool foundEven = false;
    for (int n : numbers) {
        if (n % 2 == 0) foundEven = true;
    }
    cout << boolalpha << foundEven << endl;
    return 0;
}
```

```text
true
```

## From experience

Be careful with functions that take several booleans, such as `createUser(true, false, true)`. No reader knows what that means. Named variables or an `enum` are far clearer.

## Common mistakes

- **Using `=` instead of `==`.** `if (age = 18)` stores 18 and is always true.
- **Writing `True` or `FALSE`.** It must be `true` or `false`.
- **Writing `10 < x < 20`.** C++ does not read this as a range. Write `x > 10 && x < 20`.

## Check yourself

1. With `int x = 5;`, what is `x > 10`? What is `x != 10`?
2. Rewrite `if (isValid == false)` cleanly.
3. Why is `-3` treated as `true`?

## Answers

1. `x > 10` is `false`, and `x != 10` is `true`.
2. `if (!isValid)`.
3. In a condition, only zero counts as `false`. Every other number, negative ones included, counts as `true`.
