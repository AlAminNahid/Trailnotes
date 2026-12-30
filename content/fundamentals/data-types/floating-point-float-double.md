---
title: Floating-point (float, double)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Floating-point** types hold numbers with a fractional part, and also very large or very small numbers. C++ offers `float`, `double` and `long double`.

## How it works

The computer stores such a number like scientific notation: a **sign**, some **significant digits** and an **exponent** that says where the point goes. The point "floats", which is where the name comes from.

The number of significant digits is limited. That limit is called **precision**.

| Type | Typical size | Reliable digits | Use it for |
| --- | --- | --- | --- |
| `float` | 4 bytes | about 7 | Graphics, huge arrays, limited hardware |
| `double` | 8 bytes | about 15 | **The default choice** |
| `long double` | varies | at least as many as `double` | Special numeric work |

A plain `3.14` in code is a `double`. `3.14f` is a `float`.

## Seeing the precision

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    float f = 1.0f / 3;
    double d = 1.0 / 3;
    cout << setprecision(12) << f << endl;
    cout << setprecision(12) << d << endl;
    return 0;
}
```

```text
0.333333343267
0.333333333333
```

The `float` goes wrong after about seven digits.

## Decimals are approximations

Computers use binary. Just as 1/3 cannot be written exactly in decimal, **0.1 cannot be written exactly in binary**. Small errors are therefore normal:

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    double sum = 0.1 + 0.2;
    cout << boolalpha << (sum == 0.3) << endl;
    cout << (fabs(sum - 0.3) < 1e-9) << endl;
    return 0;
}
```

```text
false
true
```

**Never compare floating-point values with `==`.** Check whether the difference is smaller than a tolerance you choose. For very large or very small values, scale that tolerance to the size of the numbers.

## Money

Do not store money in `float` or `double`. Errors accumulate over thousands of transactions. Store a whole number of cents, or use a decimal library.

## Going deeper: special values

Dividing a `double` by zero does not crash on common hardware. `1.0 / 0.0` gives **infinity**, and `0.0 / 0.0` gives **NaN** ("not a number"). NaN is unusual: it is not equal to anything, not even itself. Use `std::isnan` to test for it.

## From experience

Use `double` unless you can state why not. Round only when **displaying** a value, never in the middle of a calculation:

```cpp
cout << fixed << setprecision(2) << 19.5 << endl;   // 19.50
```

`fixed` and `setprecision` come from `<iomanip>`.

## Common mistakes

- **Comparing with `==`.**
- **Writing `1 / 3`** and expecting `0.333`. Both are integers, so the answer is `0`. Write `1.0 / 3`.
- **Using `float` by habit** and losing precision.

## Check yourself

1. Why does `double half = 1 / 2;` give `0`?
2. Which type would you use for a price, and how would you store it?
3. Write a test for "are these two `double` values practically equal?"

## Answers

1. `1 / 2` is worked out first with whole numbers and gives 0. Only then is it converted to `0.0`. Write `1.0 / 2`.
2. An integer type, holding the smallest unit. 19.99 is stored as 1999 cents.
3. Compare the difference with a tolerance: `fabs(a - b) < 1e-9`. Scale the tolerance if the values are very large or very small.
