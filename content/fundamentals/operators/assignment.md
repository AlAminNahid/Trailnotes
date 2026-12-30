---
title: Assignment operator
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The **assignment operator** `=` stores a value in a variable. It is read right to left: **evaluate the right side, then put the result into the left side.**

## It is not mathematical equality

```cpp
#include <iostream>
using namespace std;

int main() {
    int count = 5;
    count = count + 1;    // read 5, add 1, store 6
    cout << count << endl;
    return 0;
}
```

```text
6
```

As an equation, `count = count + 1` is impossible. As an instruction, it is perfectly sensible.

## Left side and right side

The left side must be something that **can hold a value**, such as a variable or an array element. The right side can be any expression.

```cpp
total = price * quantity;   // fine
marks[2] = 80;              // fine
10 = total;                 // error
```

The technical names are **lvalue** (has a place in memory) and **rvalue** (a temporary value). Compiler messages use them.

## Assignment produces a value

The result of `a = 5` is `a` itself, which allows chaining:

```cpp
int a, b, c;
a = b = c = 0;     // c = 0, then b = c, then a = b
```

It also explains why `if (x = 5)` compiles: it assigns and then tests the result.

## Copy, not link

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string a = "blue";
    string b = a;        // b gets its own copy
    a = "red";
    cout << a << " " << b << endl;
    return 0;
}
```

```text
red blue
```

## Initialization is different

`int x = 5;` **creates** a variable with a value. `x = 7;` **replaces** the value of an existing one. A `const` can be initialized but never assigned.

## Type conversion on assignment

The value is converted to the type of the left side. `int n = 0; n = 2.9;` stores `2`.

## Common mistakes

- **Writing it backwards:** `b = a` copies `a` into `b`, not the other way.
- **Using `=` in a condition.**
- **Losing a value** by overwriting it before saving it.

## Check yourself

1. After `int x = 3, y = 8; x = y; y = x;`, what are both values?
2. Why does `x + 1 = y;` not compile?
3. What does `a = b = 10` do, step by step?

## Answers

1. Both are `8`. The original 3 was overwritten before it could be used.
2. `x + 1` is a temporary result with no place to store a value, so it cannot be on the left.
3. First `b = 10` stores 10 in `b`. Its result, `b`, is then assigned to `a`. Both hold 10.
