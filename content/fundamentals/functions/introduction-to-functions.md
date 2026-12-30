---
title: Introduction to functions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **function** is a named block of code that does one job. You define it once and **call** it whenever you need that job done. Functions are how programs grow without becoming a mess.

## Think of a recipe card

The card is written once. Anyone can follow it any number of times, with different ingredients, and get a result.

## Why they matter

- **Reuse:** write once, use many times.
- **One place to fix:** a corrected function fixes every call.
- **Abstraction:** you can use `sqrt()` without knowing how it works.
- **Testing:** a small piece can be checked on its own.

## The anatomy

```cpp
int add(int a, int b) {     // return type, name, parameters
    return a + b;           // body, and the result
}
```

| Part | Meaning |
| --- | --- |
| `int` | Type of the value handed back |
| `add` | Name, usually a verb |
| `(int a, int b)` | Inputs |
| `{ ... }` | What it does |
| `return` | Sends the result back and ends the function |

## Calling it

```cpp
#include <iostream>
using namespace std;

double areaOfRectangle(double width, double height) {
    return width * height;
}

int main() {
    double room = areaOfRectangle(4, 3);
    double hall = areaOfRectangle(10, 6);
    cout << room << " " << hall << endl;
    cout << room + hall << endl;
    return 0;
}
```

```text
12 60
72
```

## What happens during a call

1. The arguments are copied into the parameters.
2. `main` pauses and remembers where it was.
3. The function runs with its own local variables.
4. `return` sends the value back and those locals disappear.
5. `main` continues.

The memory that records paused calls is named the **call stack**. When an error report shows a "stack trace", this is what it lists.

## Declare before use

The compiler reads top to bottom. To define a function below `main`, give a **declaration** (a prototype) first:

```cpp
#include <iostream>
using namespace std;

int square(int n);          // declaration: a promise

int main() {
    cout << square(6) << endl;
    return 0;
}

int square(int n) {         // definition
    return n * n;
}
```

```text
36
```

Larger projects put declarations in **header files** (`.h`) and definitions in `.cpp` files.

## Common mistakes

- **Defining a function but never calling it.**
- **Forgetting `return`** in a function that promises a value.
- **Printing instead of returning** when the caller needs the value.

## Check yourself

1. Write `isEven(int n)` that returns a `bool`.
2. Write `celsiusToFahrenheit`.
3. What is the difference between a declaration and a definition?

## Answers

1. `bool isEven(int n) { return n % 2 == 0; }`
2. `double celsiusToFahrenheit(double c) { return c * 9 / 5 + 32; }`
3. A declaration gives the name, parameters and return type. A definition also contains the body.
