---
title: C++ versions and which to use
reviewed: 2026-12-30
reviewEveryMonths: 6
---

C++ is a living language. A committee publishes a new **standard** about every three years, and each one is named after its year. **C++20** is the version finished in 2020.

You do not need to learn them all. You need to know which one you are using, and why an example from the internet might not compile.

## Think of editions of a textbook

A new edition adds chapters and corrects old ones, but most pages stay the same. Almost everything in this roadmap works in every edition since C++11.

## The versions that matter

| Version | What it brought, in short |
| --- | --- |
| C++98 | The first official standard |
| C++11 | The start of "modern C++": `auto`, range `for`, lambdas, smart pointers |
| C++14, C++17 | Refinements: `make_unique`, `optional`, `string_view`, the filesystem library |
| C++20 | Concepts, ranges, `std::format`, modules, coroutines |
| C++23 | `std::print`, `std::expected` |
| C++26 | Reflection, contracts. The committee finished its technical work in March 2026 |

## Choosing the version

You pick it with a compiler flag:

```bash
g++ -std=c++20 -Wall -Wextra hello.cpp -o hello
```

Without the flag you get the compiler's default, which differs between compilers and releases. GCC 16 uses C++20 by default, while GCC 11 to 15 used C++17. Writing the flag yourself removes the guesswork.

**Recommendation:** learn with `-std=c++20`. Compilers support most of it well, and it covers everything in this roadmap apart from a few short remarks about newer features.

## Asking the compiler

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << boolalpha << (__cplusplus >= 202002L) << endl;
    return 0;
}
```

```text
true
```

`__cplusplus` holds the year and month of the standard in use. `202002L` means C++20. If you see `false`, an older version is active.

## A taste of newer C++

C++20 can build text from a template, where each `{}` is filled in turn:

```cpp
#include <iostream>
#include <format>
#include <string>
using namespace std;

int main() {
    string name = "Ada";
    double average = 91.456;
    cout << format("{} scored {:.1f}", name, average) << endl;
    return 0;
}
```

```text
Ada scored 91.5
```

`{:.1f}` means "one digit after the point". C++23 goes one step further with `println("{} scored {:.1f}", name, average);` from `<print>`, which needs no `cout` at all. This roadmap uses `cout`, because it works everywhere and you will meet it in almost all existing code.

## Going deeper: standard and compiler are different things

The **standard** is a document. A **compiler** such as GCC, Clang or MSVC is a program that implements it. A new feature may take years to appear in every compiler. The site cppreference.com lists which compiler supports what, and is the best reference for the language in general.

## From experience

Companies rarely use the newest version. Many projects run on C++17 or C++20, and some on older ones. Before using a feature at work, check which version the project is built with. The basics you are learning now do not change.

## Common mistakes

- **Copying a modern example and compiling it as an old version.** Look at the `-std` flag first.
- **Learning from very old material.** If it uses `void main()` or `#include <iostream.h>`, find something newer.
- **Chasing new features before the basics.** Variables, loops and functions come first.

## Check yourself

1. What does `-std=c++20` do?
2. Why might the same file compile on your friend's computer and not on yours?
3. What is the difference between the C++ standard and a C++ compiler?

## Answers

1. It tells the compiler to follow the C++20 version of the language.
2. The two compilers may have different default versions, or one may be too old to support a feature. Using the same `-std` flag solves the first problem.
3. The standard is the document that defines the language. A compiler is a program that puts the document into practice.
