---
title: Integer (int)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **integer** is a whole number: negative, zero or positive, with no fractional part. In C++ the everyday integer type is `int`. Use it for counting: students, attempts, items, years.

## What a type really is

A **data type** tells the computer three things: how much memory to reserve, how to interpret the bits in it, and which operations make sense. An `int` is normally **4 bytes (32 bits)**, read as a signed whole number.

32 bits give 2³² different patterns, shared between negative and positive values:

- **Smallest:** -2,147,483,648
- **Largest:** 2,147,483,647

About plus or minus 2.1 billion. Remember that figure; you will use it for years.

## Integer arithmetic

```cpp
#include <iostream>
using namespace std;

int main() {
    int apples = 17, people = 5;
    cout << apples + people << endl;
    cout << apples - people << endl;
    cout << apples * people << endl;
    cout << apples / people << endl;   // whole part only
    cout << apples % people << endl;   // remainder
    return 0;
}
```

```text
22
12
85
3
2
```

**Integer division throws away the fraction.** `17 / 5` is `3`, not `3.4` and not rounded. The remainder `2` is what is left over: `3 * 5 + 2 == 17`.

With negative numbers, C++ cuts towards zero: `-7 / 2` is `-3`, and `-7 % 2` is `-1`.

## Overflow

A result outside the range does not fit. For a signed `int` this is **undefined behaviour**: the program may produce a nonsense number, or misbehave in stranger ways. Nothing warns you while it runs.

```cpp
int big = 2000000000;
int wrong = big + big;                  // overflow: do not do this
long long right = 1LL * big + big;      // correct: 4000000000
```

The `1LL *` makes the calculation happen in `long long`. Storing the result in a `long long` is not enough on its own, because the addition would already have overflowed.

## Writing integer values

```cpp
int population = 1'000'000;   // ' separates digits for readability
int hex = 0xFF;               // 255 in base 16
int binary = 0b1010;          // 10 in base 2
```

A leading zero means base 8, so `010` is **eight**. Do not pad numbers with zeros.

## From experience

- **Money:** store it as a whole number of the smallest unit (cents, poisha) to avoid decimal rounding errors.
- **Ranges:** ask "how large can this become?" for every counter and every multiplication. Real systems have failed because a counter passed 2.1 billion.

## Common mistakes

- **Expecting `7 / 2` to give `3.5`.**
- **Dividing by zero.** With integers it usually crashes the program.
- **Overflow in an intermediate step**, such as `a * b` before dividing.

## Check yourself

1. What are `20 / 6` and `20 % 6`?
2. Use `/` and `%` to split `135` minutes into hours and minutes.
3. Why can `(a + b) / 2` overflow for two large values, and how does `a + (b - a) / 2` help?

## Answers

1. `3` and `2`.
2. `135 / 60` is 2 hours, and `135 % 60` is 15 minutes.
3. The sum `a + b` may go beyond the largest `int` before the division happens. When `a` and `b` are not negative and `b >= a`, the difference `b - a` always fits, and so does the final result.
