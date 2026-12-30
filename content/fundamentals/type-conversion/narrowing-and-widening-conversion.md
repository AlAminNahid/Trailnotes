---
title: Narrowing and widening conversion
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Conversions differ in one thing that matters: **can every value of the source type fit in the destination?**

- **Widening:** yes. The conversion is safe.
- **Narrowing:** no. Information can be lost.

## Think of pouring water

From a cup into a jug, everything fits. From a jug into a cup, some may spill. The pouring is allowed either way, which is exactly the problem.

## The usual cases

| Widening (safe) | Narrowing (risky) | What can be lost |
| --- | --- | --- |
| `char` → `int` | `int` → `char` | Range |
| `short` → `int` → `long long` | `long long` → `int` | Range |
| `float` → `double` | `double` → `float` | Precision and range |
| `int` → `double` | `double` → `int` | The fraction |

One subtlety: `int` → `float` and `long long` → `double` can lose precision, even though the destination has a wider range.

## Seeing it

```cpp
#include <iostream>
using namespace std;

int main() {
    int small = 42;
    long long big = small;            // widening
    double d = small;                 // widening
    cout << big << " " << d << endl;

    double pi = 3.99;
    int cut = pi;                     // narrowing: fraction lost
    cout << cut << endl;

    int large = 70000;
    short tiny = large;               // narrowing: does not fit
    cout << tiny << endl;

    int exact = 16777217;
    float approx = exact;             // precision lost
    cout << static_cast<int>(approx) << endl;
    return 0;
}
```

On a typical computer:

```text
42 42
3
4464
16777216
```

`70000` became `4464` because only the lowest 16 bits were kept (70000 - 65536). Nothing warned you while the program ran.

## Your safety net: braces

```cpp
int a = 3.9;    // accepted, stores 3
int b{3.9};     // compile error: narrowing
```

## Narrowing on purpose

Sometimes you want it. Say so, and check the range first:

```cpp
long long total = 500;
if (total >= INT_MIN && total <= INT_MAX) {   // from <climits>
    int safe = static_cast<int>(total);
}
```

## From experience

Narrowing bugs hide because small test values work perfectly. They appear in production, when numbers grow. A famous case is the Ariane 5 rocket in 1996, lost after a large floating-point value was converted into a 16-bit integer it could not fit in.

## Common mistakes

- **Ignoring compiler warnings** about conversion. Add `-Wconversion` to see more of them.
- **Assuming narrowing rounds.**
- **Testing only with small numbers.**

## Check yourself

1. Classify each: `long long x = 5;`, `int y = 9.7;`, `float f = 2.5;`.
2. What does `y` hold?
3. How does `{ }` initialization help you?

## Answers

1. The first is widening. The second is narrowing. The third is `double` to `float`, which is narrowing by type, although 2.5 happens to fit exactly.
2. `9`. The fraction is cut off.
3. It refuses to compile a narrowing conversion that could lose information.
