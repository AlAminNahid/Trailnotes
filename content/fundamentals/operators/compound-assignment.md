---
title: Compound assignment
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **compound assignment** combines an operation with assignment. It updates a variable based on its current value.

| Short form | Means |
| --- | --- |
| `x += y` | `x = x + y` |
| `x -= y` | `x = x - y` |
| `x *= y` | `x = x * y` |
| `x /= y` | `x = x / y` |
| `x %= y` | `x = x % y` |

## A piggy bank

```cpp
#include <iostream>
using namespace std;

int main() {
    int savings = 100;
    savings += 50;
    cout << savings << endl;
    savings -= 30;
    cout << savings << endl;
    savings *= 2;
    cout << savings << endl;
    savings /= 7;
    cout << savings << endl;
    savings %= 5;
    cout << savings << endl;
    return 0;
}
```

```text
150
120
240
34
4
```

`240 / 7` is `34` because both are integers.

## The whole right side goes first

`x *= a + b` means `x = x * (a + b)`, not `x * a + b`:

```cpp
int x = 2;
x *= 3 + 4;    // x is 14, not 10
```

## Where you will use them

**Accumulating** is one of the most common patterns in programming:

```cpp
#include <iostream>
using namespace std;

int main() {
    int sum = 0;
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    cout << sum << endl;
    return 0;
}
```

```text
5050
```

They also build text: `message += " done";`.

## Why prefer them

The variable's name appears **once**, so you cannot mistype it on one side. With a long target such as `report.totals[month] += amount;`, the benefit is obvious, and the target is evaluated only once.

## Going deeper

There is a subtle difference with conversions. If `c` is a `char`, `c = c + 1` produces an `int` that is then converted back, and `c += 1` does the same conversion silently. There are also bit versions (`&=`, `|=`, `^=`, `<<=`, `>>=`) that you will meet in low-level code.

## Common mistakes

- **Writing `=+` instead of `+=`.** `x =+ 5` sets `x` to positive 5.
- **Using one on an uninitialized variable.** `sum += i` needs `sum` to start at `0`.

## Check yourself

1. Start with `n = 10`. Apply `n += 5; n *= 2; n %= 7;`. What is `n`?
2. What is `x` after `int x = 5; x -= 2 * 3;`?
3. Why must an accumulator for a product start at `1`?

## Answers

1. `2`. The steps are 15, then 30, then `30 % 7`.
2. `-1`. The right side is worked out first: `5 - 6`.
3. Multiplying by 0 always gives 0. Starting at 1 leaves the first value unchanged.
