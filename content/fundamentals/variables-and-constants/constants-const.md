---
title: Constants (const)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **constant** is a named value that cannot be changed after it is created. In C++ you declare one with `const`. It is a promise that the compiler enforces for you.

## Why constants matter

Compare these two lines:

```cpp
total = price + price * 0.15;
total = price + price * TAX_RATE;
```

The first contains a **magic number**: a value with no explanation. The second says what it means. Constants give you three things:

- **Meaning:** the name explains the value.
- **One place to change:** update the rate once, not in twenty places.
- **Protection:** accidental changes are rejected before the program runs.

## Declaring one

A constant must be initialized at once, because you can never assign to it later.

```cpp
#include <iostream>
using namespace std;

int main() {
    const double PI = 3.14159;
    double radius = 2;
    cout << PI * radius * radius << endl;
    // PI = 3;          // error: assignment of read-only variable
    return 0;
}
```

```text
12.5664
```

## Run time and compile time

A `const` value may be decided while the program runs:

```cpp
int age;
cin >> age;
const int ageAtStart = age;   // fixed from now on
```

`constexpr` is stronger: the value must be known **when the program is compiled**.

```cpp
constexpr int SECONDS_PER_HOUR = 60 * 60;
int slots[SECONDS_PER_HOUR];     // allowed: the size is known in advance
```

| | `const` | `constexpr` |
| --- | --- | --- |
| Can change later | No | No |
| Value may come from user input | Yes | No |
| Usable where a compile-time value is needed | Only if initialized with one | Yes |

A useful rule: use `constexpr` for fixed values you know while writing the code, and `const` for values fixed once at run time.

## Why not `#define`?

Older code writes `#define PI 3.14159`. That is plain text replacement, done before compilation. It has no type and ignores scope. Prefer `const` or `constexpr`.

## Going deeper: const in functions

`const` also documents what a function will not change:

```cpp
void printName(const string& name);   // reads the name, cannot modify it
```

The `&` means the function works with the original instead of a copy. You will study this with function parameters. It is one of the most common lines in professional C++.

## From experience

Many senior developers make a variable `const` **by default** and remove the word only when it really must change. It tells the reader, "you do not need to watch this one", which makes long functions far easier to follow.

## Common mistakes

- **`const int MAX;`** with no value.
- **Repeating a raw number** in several places instead of naming it.
- **Naming the value instead of the meaning:** `const int TEN = 10;` helps nobody. `MAX_ATTEMPTS` does.

## Check yourself

1. Name a tax rate of 15% as a constant.
2. Which of these can be `constexpr`: the number of days in a week, the user's age, the size of a chess board?
3. Why is `const` better than a comment saying "do not change this"?

## Answers

1. `const double TAX_RATE = 0.15;`, or with `constexpr`.
2. The days in a week and the size of a chess board. The user's age is known only while the program runs, so it can be `const` but not `constexpr`.
3. The compiler enforces `const`. A comment can be ignored or missed.
