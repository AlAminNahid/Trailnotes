---
title: Void (void)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

`void` is the type that means **no value**. You cannot store anything in it. It exists so you can state clearly that something produces or expects nothing.

## Functions that only act

A **function** is a named block of code that does one job. Some compute a result and give it back. Others just perform an action. The second kind has the return type `void`.

```cpp
#include <iostream>
using namespace std;

void printLine() {               // acts, returns nothing
    cout << "----------" << endl;
}

int add(int a, int b) {          // computes, returns an int
    return a + b;
}

int main() {
    printLine();
    cout << add(2, 3) << endl;
    printLine();
    return 0;
}
```

```text
----------
5
----------
```

## `return` in a void function

A `void` function ends by itself at its closing brace. A bare `return;` leaves early, which is useful for rejecting bad input:

```cpp
void printAge(int age) {
    if (age < 0) return;         // nothing sensible to print
    cout << age << endl;
}
```

This pattern is called a **guard clause**. It keeps the main logic flat and readable.

## What you cannot do

```cpp
void x;                  // error: there is nothing to store
int y = printLine();     // error: printLine gives nothing back
```

## Why `main` is not void

`main` returns an `int` to the operating system. `0` means success and anything else signals a failure, which scripts and other programs check. In C++, `void main()` is not valid, even though you may see it in old books.

## Going deeper: `void*`

`void*` is a pointer to memory of **unknown type**. It appears in low-level and C code. You must convert it to a real pointer type before using what it points to. In modern C++ you rarely need it, because templates do the job safely.

## Design advice from experience

Ask whether a function should **return** a result instead of printing it. A function that returns a total can be printed, saved, tested or added to something else. A `void` function that prints the total can only print.

## Common mistakes

- **Using the result of a `void` function.**
- **Printing when you should return.**
- **Declaring `void main()`.**

## Check yourself

1. Should a function that shows today's date be `void`? What about one that works out an age?
2. What does `return;` do inside a `void` function?
3. Turn a function that prints the square of a number into one that returns it.

## Answers

1. Showing the date only acts, so `void` is fine. Working out an age produces a result, so it should return an `int`.
2. It leaves the function at once, without giving back a value.
3. `int square(int n) { return n * n; }`. The caller can now print it, store it or test it.
