---
title: Variable declaration and initialization
reviewed: 2026-12-30
reviewEveryMonths: 12
---

- **Declaration** introduces a variable: its type and its name.
- **Initialization** gives it a value at the moment it is created.
- **Assignment** replaces the value of a variable that already exists.

People often blur these together. Keeping them apart explains several rules later on.

## The three in code

```cpp
int age;              // declaration, no value yet
age = 20;             // assignment

int height = 170;     // declaration with initialization
int width = 0, depth = 0;   // two variables of the same type
```

C++ is **statically typed**: the type is fixed at declaration and never changes.

## The most important rule

A local variable that you do not initialize does **not** start at zero. Its contents are unpredictable, and reading it is **undefined behaviour**: the C++ standard makes no promise at all about what your program will do. It might print a strange number, or appear to work today and fail tomorrow.

```cpp
int total;                 // indeterminate value
int result = total + 5;    // bug: reading total
```

C++26 softens this rule. Reading such a variable becomes **erroneous behaviour**: still a bug, but one with limited, defined consequences instead of none at all. Most code is built with older versions, so do not rely on it.

The fix is one habit: **initialize every variable where you declare it.**

(Global and `static` variables do start at zero, but relying on that makes code harder to read.)

## Ways to initialize

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 5;      // copy initialization
    int b(6);       // direct initialization
    int c{7};       // brace initialization
    int d{};        // empty braces: zero
    cout << a << " " << b << " " << c << " " << d << endl;
    return 0;
}
```

```text
5 6 7 0
```

Brace initialization has a real advantage. It refuses to lose information silently:

```cpp
int x = 3.9;     // allowed, x becomes 3, the .9 is thrown away
int y{3.9};      // error: narrowing conversion
```

## Going deeper: letting the compiler infer the type

With `auto`, the type is taken from the starting value:

```cpp
auto count = 10;       // int
auto price = 9.99;     // double
auto letter = 'A';     // char
```

`auto` still gives a fixed type. It saves typing, especially with long type names. It requires an initial value, since otherwise there is nothing to infer from.

## From experience

- **Declare a variable close to where you first use it**, not all at the top of the function. The reader does not have to hunt, and you can usually initialize it with its real value.
- **One variable per line** is easier to read and to change.
- **Enable warnings** (`-Wall -Wextra`). The compiler can often spot an uninitialized variable for you.

## Common mistakes

- **Using a value that was never set.**
- **Declaring the same name twice** in the same block.
- **Using a name before its declaration.** The compiler reads from top to bottom.
- **Thinking `int a, b = 5;` sets both.** Only `b` is initialized.

## Check yourself

1. Label each line as declaration, initialization or assignment: `double p;`, `p = 2.5;`, `int q = 4;`.
2. Why is `int sum;` followed by `sum = sum + 1;` a bug?
3. What happens with `int n{2.5};`, and why is that helpful?

## Answers

1. Declaration, assignment, and declaration with initialization.
2. `sum` has no starting value, so the right side reads something unpredictable. Write `int sum = 0;`.
3. It does not compile, because the `.5` would be lost. You find the mistake while building and not from a wrong result later.
