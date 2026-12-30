---
title: Ternary operator
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The **conditional operator** `?:` chooses one of two values based on a condition. It is called *ternary* because it takes three operands.

```cpp
condition ? valueIfTrue : valueIfFalse
```

Read `?` as "then" and `:` as "otherwise".

## An expression, not a statement

The key difference from `if`: it **produces a value**, so you can use it inside another line.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    int age = 20;
    string ticket = age >= 18 ? "Adult" : "Child";
    cout << ticket << endl;

    int items = 1;
    cout << items << (items == 1 ? " item" : " items") << endl;

    int a = 7, b = 12;
    int largest = a > b ? a : b;
    cout << largest << endl;
    return 0;
}
```

```text
Adult
1 item
12
```

## Why it matters with const

An `if` cannot initialize a constant after declaring it, but `?:` can:

```cpp
const double rate = isMember ? 0.10 : 0.0;
```

## Only one side runs

Only the chosen branch is evaluated, so `count != 0 ? total / count : 0` is safe.

## Types must agree

Both branches need types that can be converted to a common one. `flag ? 1 : "one"` does not compile.

## When not to use it

Nesting quickly becomes unreadable:

```cpp
string g = m >= 80 ? "A" : m >= 60 ? "B" : m >= 40 ? "C" : "F";
```

If you must, lay it out one condition per line. Often an `if / else if` chain is better. And if the branches **do things** instead of choosing a value, use `if`.

## From experience

A good test: can you read the line aloud once and understand it? "The ticket is adult if age is at least 18, otherwise child." That is a good ternary.

## Common mistakes

- **Nesting several.**
- **Forgetting brackets** around it inside `cout`.
- **Using it for actions** rather than values.

## Check yourself

1. Write one line that sets `sign` to `"positive"` or `"not positive"`.
2. Find the smaller of two numbers with `?:`.
3. Rewrite `if (x > 0) y = x; else y = -x;` as one line. What does it compute?

## Answers

1. `string sign = n > 0 ? "positive" : "not positive";`
2. `int smallest = a < b ? a : b;`
3. `y = x > 0 ? x : -x;`. It computes the absolute value.
