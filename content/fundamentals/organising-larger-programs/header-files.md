---
title: Header files
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **header file** tells other files **what exists**: which functions and types they can use. The matching `.cpp` file contains **how it works**. Splitting them lets a program grow without becoming one endless file.

## Think of a restaurant menu

The menu lists the dishes you can order. The kitchen knows how to cook them. Guests need the menu, not the recipes.

## A small example

**temperature.h**, the menu:

```cpp
#pragma once

double toFahrenheit(double celsius);
double toCelsius(double fahrenheit);
```

**temperature.cpp**, the kitchen:

```cpp
#include "temperature.h"

double toFahrenheit(double celsius) { return celsius * 9 / 5 + 32; }
double toCelsius(double fahrenheit) { return (fahrenheit - 32) * 5 / 9; }
```

**main.cpp**, the guest:

```cpp
#include <iostream>
#include "temperature.h"

int main() {
    std::cout << toFahrenheit(100) << std::endl;
    return 0;
}
```

Build both `.cpp` files together:

```bash
g++ -std=c++20 -Wall main.cpp temperature.cpp -o app
./app
```

```text
212
```

You never list the `.h` file in the command. `#include` brings it in.

## What `#include` really does

It copies the text of the file into that place, nothing more.

- `<iostream>` with angle brackets: search the system and library folders.
- `"temperature.h"` with quotes: search next to the current file first.

## Why `#pragma once`?

In a larger program, a header can be included twice by different routes. A struct defined twice is an error. `#pragma once` says, "include me only one time per `.cpp` file". Older code does the same with an **include guard**:

```cpp
#ifndef TEMPERATURE_H
#define TEMPERATURE_H
// contents
#endif
```

`#pragma once` is not in the official standard, but every major compiler supports it.

## What goes where

| In the header | In the `.cpp` file |
| --- | --- |
| Function declarations | Function definitions |
| Struct, class and enum definitions | Bodies of member functions |
| Templates, with their bodies | Helpers used only in this file |
| `inline constexpr` constants | Changeable global variables, if you must have them |

## A class in two files

```cpp
// counter.h
#pragma once

class Counter {
    int value = 0;
public:
    void increase();
    int get() const;
};
```

```cpp
// counter.cpp
#include "counter.h"

void Counter::increase() { value++; }
int Counter::get() const { return value; }
```

`Counter::` says which class the function belongs to.

## Going deeper: the one definition rule

You may **declare** something many times, but an ordinary function must be **defined** exactly once in the whole program. If you put a normal function body in a header that two `.cpp` files include, there are two definitions and the linker reports a "duplicate symbol" or "multiple definition". Either move the body to a `.cpp` file, or mark it `inline`.

C++20 also has **modules**, which replace textual inclusion with `import`. They build faster and avoid many of these problems, but tools and projects are still moving to them. Headers are what you will find almost everywhere.

## From experience

- **Each header should include what it needs itself**, so that it works wherever it is used.
- **Include a file's own header first** in its `.cpp`. If the header forgot something, you find out at once.
- **Keep headers small.** Every file that includes one must be rebuilt when it changes.

## Common mistakes

- **`using namespace std;` in a header.** It is forced on everyone who includes it.
- **Including a `.cpp` file.** Include the header and add the `.cpp` to the build command.
- **Forgetting a `.cpp` in the build**, which gives "undefined reference".

## Check yourself

1. What belongs in a header, and what in a `.cpp` file?
2. What does `#pragma once` prevent?
3. You see "multiple definition of `add(int, int)`". What probably happened?

## Answers

1. The header has declarations and type definitions. The `.cpp` file has the function bodies.
2. The same header being included twice in one `.cpp` file.
3. The body of `add` is in a header that several `.cpp` files include. Move it to one `.cpp` file, or mark it `inline`.
