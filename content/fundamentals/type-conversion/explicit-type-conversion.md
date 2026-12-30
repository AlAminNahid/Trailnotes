---
title: Explicit type conversion
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Explicit conversion**, or **casting**, is a type change that you ask for in the code. It says to every reader: "this conversion is intentional."

## `static_cast`

The standard C++ form for everyday conversions:

```cpp
static_cast<TargetType>(value)
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 7, count = 2;

    double wrong = total / count;                        // too late
    double right = static_cast<double>(total) / count;   // convert first
    cout << wrong << " " << right << endl;

    cout << static_cast<int>(3.9) << " " << static_cast<int>(-3.9) << endl;
    cout << static_cast<int>('A') << endl;
    cout << static_cast<char>(97) << endl;
    return 0;
}
```

```text
3 3.5
3 -3
65
a
```

Three things to notice:

- The cast must happen **before** the division. `static_cast<double>(total / count)` is still `3`.
- Converting to `int` **truncates** towards zero. It never rounds.
- A cast creates a new temporary value. `total` itself is unchanged.

## When you want rounding

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    cout << round(3.5) << " " << floor(3.9) << " " << ceil(3.1) << endl;
    return 0;
}
```

```text
4 3 4
```

## Text and numbers

A cast does **not** turn text into a number. Use the conversion functions:

```cpp
int n = stoi("42");            // text to int
double x = stod("3.14");       // text to double
string s = to_string(99);      // number to text
```

`stoi` and `stod` report bad input by throwing an error.

## The C-style cast

```cpp
double d = (double)total;
```

It works, but it can silently perform dangerous conversions, and it is hard to find in a large project. `static_cast` refuses nonsense and is easy to search for.

## Going deeper: the other casts

| Cast | Purpose |
| --- | --- |
| `static_cast` | Ordinary, checked-at-compile-time conversions |
| `dynamic_cast` | Safely moving down a class hierarchy |
| `const_cast` | Removing `const`, rarely justified |
| `reinterpret_cast` | Treating raw bits as another type, low-level only |

## From experience

A cast is you overriding the compiler. Before adding one to silence a warning, ask what the warning was protecting you from. Often the real fix is to choose a better type at the start.

## Common mistakes

- **Casting the result** instead of an operand.
- **Expecting rounding** from a cast.
- **Casting away a warning** without checking the range.

## Check yourself

1. Print the average of `int sum = 10, n = 4;` as `2.5`.
2. What is `static_cast<int>(-2.7)`?
3. How would you turn the text `"2026"` into a number?

## Answers

1. Convert before dividing: `cout << static_cast<double>(sum) / n;`.
2. `-2`. A cast cuts towards zero.
3. `int year = stoi("2026");`
