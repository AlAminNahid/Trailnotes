---
title: Your first C++ program
reviewed: 2026-12-30
reviewEveryMonths: 12
---

By tradition, your first program prints `Hello, World!`. It looks trivial, but it proves something important: you can write code, build it and run it. Once that loop works, everything else is adding to it.

## The program

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello, World!" << endl;
    return 0;
}
```

It prints:

```text
Hello, World!
```

## Line by line

| Code | What it does |
| --- | --- |
| `#include <iostream>` | Brings in the input and output tools |
| `using namespace std;` | Lets you write `cout` instead of `std::cout` |
| `int main()` | The starting point. Every C++ program has exactly one `main` |
| `{ ... }` | A **block**: the instructions that belong to `main` |
| `cout << "..."` | Sends text to the screen. Read `<<` as "send to" |
| `endl` | Ends the line |
| `return 0;` | Ends `main` and reports success to the operating system |

Most instructions end with a **semicolon**. It plays the role of the full stop in a sentence.

## Run it

You can start with any online C++ compiler and install nothing. On your own computer, save the code as `hello.cpp`, then:

```bash
g++ -std=c++20 -Wall hello.cpp -o hello
./hello
```

## Make it talk back

Programs become interesting when they respond to input:

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;
    cout << "Enter your name: ";
    getline(cin, name);                  // reads the whole line, spaces included
    cout << "Welcome, " << name << "!\n";
    return 0;
}
```

If you type `Amina Rahman`, it answers `Welcome, Amina Rahman!`. The `\n` inside the text also means "new line".

## Comments

A **comment** is a note for people. The compiler ignores it.

```cpp
// a comment on one line

/* a comment that
   spans several lines */
```

Good comments explain **why** something is done. The code already shows what it does.

## Going deeper: two professional habits

**`using namespace std;`** keeps small practice programs short. In large projects, developers usually write `std::cout` instead, because importing every name from the standard library can cause name clashes. Never put that line in a header file.

**`endl` versus `\n`.** Both end a line. `endl` also forces the output to be written immediately (a "flush"). In a loop that prints thousands of lines, `\n` is noticeably faster.

## Common mistakes

- **Forgetting the `;`** at the end of an instruction.
- **Forgetting the quotes** around text.
- **Wrong capital letters.** C++ is case sensitive: `cout` and `Cout` are different names.
- **An unmatched `{` or `}`.** Type both first, then fill in the middle.

## Check yourself

1. Change the program to print your name on one line and your city on the next.
2. Remove one semicolon on purpose and compile. Read the message. Which line does it point to?
3. Write a program that asks for a favourite food and replies with a sentence that uses it.

## Answers

1. Use two output lines inside `main`:

   ```cpp
   cout << "Amina Rahman" << endl;
   cout << "Dhaka" << endl;
   ```

2. Often the line **after** the missing semicolon, because that is where the compiler notices the problem. Some compilers point to the end of the correct line.
3. The important part is reading the whole line:

   ```cpp
   string food;
   cout << "What is your favourite food? ";
   getline(cin, food);
   cout << "I would love to try " << food << "!" << endl;
   ```
