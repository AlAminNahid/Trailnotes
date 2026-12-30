---
title: Reading compiler errors
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **compiler error** is a message saying that your code breaks a rule of the language, so no program was produced. Beginners see it as a failure. Professionals see dozens every day and treat them as directions.

## Think of a spelling checker

It cannot tell you whether your story is good. It can point to a word and say, "I do not recognise this." The compiler does the same for code.

## The anatomy of a message

This program has a mistake on line 6:

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 5;
    cout << totl << endl;
    return 0;
}
```

A compiler prints something close to this:

```text
hello.cpp:6:13: error: use of undeclared identifier 'totl'; did you mean 'total'?
```

| Part | Meaning |
| --- | --- |
| `hello.cpp` | The file |
| `6` | The line |
| `13` | The column |
| `error` | It must be fixed. A `warning` still builds |
| The rest | What the compiler did not understand |

GCC, Clang and MSVC word their messages differently, but all give these parts.

## Messages you will meet often

| Message contains | Usual cause |
| --- | --- |
| `expected ';'` | A missing semicolon, often on the line **above** |
| `was not declared`, `undeclared identifier` | A typing mistake, a missing `#include`, or a name used outside its scope |
| `no matching function for call` | The wrong number or type of arguments |
| `cannot convert`, `no viable conversion` | A value of the wrong type |
| `expected '}'` | An unclosed block |
| `undefined reference`, `undefined symbols` | A **linker** error: declared but never defined |

The last one is different. The compiler was satisfied, but the linker could not find the body of a function.

## A method that works

1. **Go to the first error.** Ignore the rest for now.
2. **Read the whole line**, including the file and line number.
3. **Look at that line and the one above it.**
4. **Fix one thing and compile again.** Later errors often vanish by themselves.

## Warnings deserve the same respect

```cpp
int count = 0;
if (count = 5) { }    // warning: did you mean ==?
```

This builds and is wrong. Always compile with `-Wall -Wextra`.

## Going deeper: very long errors

Mistakes with library types can produce a page of text full of `<` and `>`. Do not read it all. Search for the first line that contains `error:` and the first mention of **your own** file. Those two lines nearly always hold the answer.

## From experience

- **Compile often**, after every few lines. If it worked a minute ago, the mistake is in what you just typed.
- **Search the message without your own names in it.** Someone has met it before.
- **When you are truly stuck, remove code** until it compiles, then put it back piece by piece.

## Common mistakes

- **Fixing the last error first**, because it is the one on screen.
- **Changing things at random** and hoping.
- **Ignoring warnings** because the program ran.

## Check yourself

1. The compiler says `expected ';'` on line 9, but line 9 looks perfect. Where do you look?
2. What is the difference between an error and a warning?
3. You get `undefined reference to 'square(int)'`. What is missing?

## Answers

1. At the end of line 8. The compiler notices the problem only when it reaches the next line.
2. An error stops the build. A warning lets it finish but points to code that is probably wrong.
3. The definition (the body) of `square`. It was declared but never written, or its file was not included in the build.
