---
title: Testing your code
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **test** runs a piece of code with a known input and checks that the answer is what it should be. Running a program once and seeing a sensible number is not a test. A test has an **expected answer decided in advance**.

## Think of checking a new lock

You do not only try the right key. You also try the wrong key, and you check the door when it is half closed. Good tests look for ways to fail.

## Which cases to choose

| Kind | For "is the mark a pass?" (40 or more) |
| --- | --- |
| Normal | 75, 20 |
| Boundary | 39, 40, 41 |
| Extreme | 0, 100 |
| Invalid | -5, 150 |

Boundaries deserve the most attention. Confusing `>` with `>=` is one of the most common bugs there is, and only the value 40 reveals it here.

## Your first automatic test

`assert` from `<cassert>` stops the program if a condition is false, and stays silent if it is true:

```cpp
#include <iostream>
#include <cassert>
using namespace std;

bool isPass(int mark) {
    return mark >= 40;
}

int main() {
    assert(isPass(75));
    assert(!isPass(20));
    assert(isPass(40));       // the boundary
    assert(!isPass(39));
    cout << "All tests passed" << endl;
    return 0;
}
```

```text
All tests passed
```

Change `>=` to `>` and run it again. The program stops and names the failing line. The computer now checks your work in a moment, every time you change something.

## Write code that can be tested

A function that **takes values and returns a result** is easy to test. A function that reads the keyboard and prints is hard. This is the practical reason for keeping input, process and output apart.

## Going deeper: names you will hear

- **Unit test:** checks one small piece, such as a function.
- **Integration test:** checks that several pieces work together.
- **Regression test:** added after fixing a bug, so that it cannot come back unnoticed.
- **Test-driven development:** writing the test first, then the code that makes it pass.

Large projects use a testing library, such as GoogleTest or Catch2, which reports every failure instead of stopping at the first. The idea is the same as `assert`.

Asserts disappear when a program is built with `-DNDEBUG`, as many release builds are. Use them to catch your own mistakes, never to check user input.

## From experience

When someone reports a bug, first write a test that fails because of it. Then fix the code until the test passes. You have proof of the fix, and protection for the future. Tests are also what gives you the courage to improve old code.

## Common mistakes

- **Testing only the case you had in mind** when you wrote the code.
- **Working out the expected answer by running the program.** Then you only test that it agrees with itself.
- **Putting needed work inside `assert`.** In a release build that work disappears.

## Check yourself

1. List five test values for "free delivery on orders of 50 or more".
2. Write three asserts for a function `int largest(int a, int b)`.
3. Why should user input not be checked with `assert`?

## Answers

1. For example 80, 49.99, 50, 0 and -1. The most important is exactly 50.
2. `assert(largest(3, 9) == 9);`, `assert(largest(9, 3) == 9);` and `assert(largest(-4, -4) == -4);`.
3. A user's mistake is a normal event, so the program should answer politely, not stop. The check may also be missing in a release build.
