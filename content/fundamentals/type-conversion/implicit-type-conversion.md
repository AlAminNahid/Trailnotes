---
title: Implicit type conversion
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Implicit conversion** is a change of type that the compiler performs on its own, without you asking. It happens when a value of one type is used where another is expected.

It is convenient. It is also the source of some of the most puzzling bugs, so learn the rules instead of hoping.

## When it happens

- Mixing types in an expression: `3 * 1.5`
- Initializing or assigning: `double d = 5;`
- Passing an argument to a function that expects another type
- Returning a value of a different type from the return type
- Testing a number as a condition: `if (count)`

## The two rules of arithmetic

**1. Small integer types are promoted to `int`.** `char`, `bool` and `short` become `int` before any arithmetic.

**2. Then both sides move to the "larger" type**, roughly in this order:

`int` → `long` → `long long` → `float` → `double` → `long double`

```cpp
#include <iostream>
using namespace std;

int main() {
    int apples = 3;
    double price = 1.5;
    cout << apples * price << endl;   // apples becomes 3.0

    char letter = 'A';
    cout << letter + 1 << endl;       // promoted to int

    bool yes = true;
    cout << yes + yes << endl;        // 1 + 1
    return 0;
}
```

```text
4.5
66
2
```

## Conversion happens operator by operator

This is the point that catches everyone. The compiler does not look ahead at where the result will go.

```cpp
#include <iostream>
using namespace std;

int main() {
    double a = 7 / 2;          // int / int first, then converted
    double b = 7 / 2.0;        // one side is double
    double c = 1 / 2 * 10.0;   // 1 / 2 is 0, then 0 * 10.0
    cout << a << " " << b << " " << c << endl;
    return 0;
}
```

```text
3 3.5 0
```

## Going deeper: signed meets unsigned

When an `int` meets an `unsigned int`, the signed value is converted to unsigned:

```cpp
int balance = -1;
unsigned int limit = 10;
bool low = balance < limit;   // false! -1 became about 4.29 billion
```

Compile with `-Wall -Wextra` and the compiler will warn you.

## Good to know

Large integers can lose precision when converted to `double` or `float`, because those keep only a limited number of digits. "Larger type" does not always mean "holds every value exactly".

## Common mistakes

- **Expecting a decimal result from two integers.**
- **Silent truncation:** `int x = 3.9;` stores `3`.
- **Ignoring signed and unsigned warnings.**

## Check yourself

1. What are `b` and `c` in `int a = 5; double b = a / 2; double c = a / 2.0;`?
2. Why is `'a' + 1` an `int`?
3. Fix `double percent = passed / total * 100;` where both are integers.

## Answers

1. `b` is `2` and `c` is `2.5`.
2. Small integer types such as `char` are promoted to `int` before any arithmetic.
3. Make the first operand a `double`: `double percent = static_cast<double>(passed) / total * 100;`. Or write `100.0 * passed / total`.
