---
title: Arithmetic operators
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **operator** is a symbol that performs an action on values. The values it works on are its **operands**. In `7 + 2`, `+` is the operator and `7` and `2` are the operands. A combination that produces a value is an **expression**.

## The five arithmetic operators

| Operator | Meaning | `17` and `5` |
| --- | --- | --- |
| `+` | Add | `22` |
| `-` | Subtract | `12` |
| `*` | Multiply | `85` |
| `/` | Divide | `3` |
| `%` | Remainder | `2` |

There is also **unary** minus, with one operand, as in `-x`. C++ has no power operator: `^` does something completely different (a bitwise operation, covered in the next group).

## The type decides the meaning of division

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << 17 / 5 << endl;        // int / int: whole part
    cout << 17.0 / 5 << endl;      // one double: real division
    cout << 17 / 5.0 << endl;
    return 0;
}
```

```text
3
3.4
3.4
```

The same symbol does two different jobs, chosen by the operand types.

## Powers and roots

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    cout << pow(2, 10) << endl;
    cout << sqrt(81) << endl;
    cout << abs(-7) << endl;
    return 0;
}
```

```text
1024
9
7
```

`pow` works with floating-point numbers. For a simple square, `x * x` is clearer and exact.

## A real use: splitting seconds

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 3725;
    int hours = total / 3600;
    int minutes = (total % 3600) / 60;
    int seconds = total % 60;
    cout << hours << "h " << minutes << "m " << seconds << "s" << endl;
    return 0;
}
```

```text
1h 2m 5s
```

## Watch the limits

- Integer division by zero is **undefined behaviour** and usually crashes.
- A result too big for the type **overflows**.
- When dividing to get an average or percentage, make one operand a `double` **before** dividing.

A useful order: multiply before dividing when working with integers. `50 * 3 / 4` gives `37`, while `50 / 4 * 3` gives `36`. Just make sure the multiplication cannot overflow.

## Common mistakes

- **Expecting a fraction from integer division.**
- **Using `^` for powers.**
- **Writing `2x`** instead of `2 * x`.

## Check yourself

1. What is `25 / 4 * 4`?
2. Convert `500` minutes to hours and minutes.
3. Compute the average of `7` and `8` so that you get `7.5`.

## Answers

1. `24`. First `25 / 4` gives 6, then `6 * 4` gives 24.
2. `500 / 60` is 8 hours, and `500 % 60` is 20 minutes.
3. `(7 + 8) / 2.0`.
