---
title: "How code runs: compilers and interpreters"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The code you write is called **source code**. A processor cannot run it directly, so something has to translate it into machine code. A **compiler** and an **interpreter** are the two main ways of doing that.

## Think of a book in another language

- A **compiler** translates the whole book before you start reading. The translation takes time once. After that, reading is fast.
- An **interpreter** is a person who translates aloud as you go. You can start immediately, but every reading pays the translation cost again.

| | Compiler | Interpreter |
| --- | --- | --- |
| When it translates | Before the program runs | While the program runs |
| What you get | An executable file | No separate file |
| Speed of the running program | Usually faster | Usually slower |
| When mistakes appear | Many are found before running | When execution reaches the line |
| Typical use | C, C++, Rust, Go | Python, Ruby, shell scripts |

## The C++ journey, step by step

Building a C++ program has four stages. One command runs them all, but knowing them makes error messages much easier to read.

1. **Preprocessing.** Lines starting with `#` are handled. `#include <iostream>` pastes in the declarations you need.
2. **Compilation.** The compiler checks your syntax and types, then produces assembly.
3. **Assembly.** The assembly becomes machine code in an **object file**.
4. **Linking.** The linker joins your object files with libraries into one **executable**.

With the `g++` compiler:

```bash
g++ -std=c++20 -Wall -Wextra hello.cpp -o hello
./hello
```

- `-std=c++20` chooses the language version.
- `-Wall -Wextra` turn on **warnings**.
- `-o hello` names the output file.

## Three kinds of errors

| Kind | When you find out | Example |
| --- | --- | --- |
| **Compile error** (or link error) | While building | A missing `;`, or a misspelt name |
| **Runtime error** | While running | Dividing a whole number by zero, or using memory that is not yours |
| **Logic error** | Only by checking the result | Using `+` where you meant `*` |

Logic errors are the hardest, because nothing complains. The program runs happily and gives the wrong answer. The defence is testing with values whose correct answer you already know.

## Going deeper: the middle ground

The line between the two approaches is not sharp. Java compiles to **bytecode**, an in-between format that runs on a virtual machine. That machine uses a **just-in-time (JIT) compiler** to turn frequently used parts into machine code while the program runs. JavaScript engines do something similar, and Python also compiles to bytecode before interpreting it.

Strictly speaking, "compiled" and "interpreted" describe how a language is usually **implemented**, not the language itself.

## From experience

- **Read the first error first.** One missing bracket can produce twenty messages. Fix the top one, then build again.
- **Treat warnings as bugs.** A warning is the compiler saying "this is legal, but I doubt you meant it". It is usually right.
- **An error message is information, not a judgement.** It normally gives the file, the line and the reason. Read all three.

## Common mistakes

- **Running the old program after editing the code.** Compile again first.
- **Believing "it compiled" means "it is correct".** It only means the rules of the language were followed.
- **Looking only at the reported line.** A missing `;` is often reported on the line after it.

## Check yourself

1. Your program compiles and says that 2 + 3 is 6. Which kind of error is this?
2. Name the four stages of building a C++ program.
3. Why can a compiler catch some mistakes that an interpreter only finds later?

## Answers

1. A **logic error**. It follows the rules of the language but calculates the wrong thing.
2. Preprocessing, compilation, assembly and linking.
3. A compiler examines the whole program before it runs. An interpreter usually meets a mistake only when execution reaches that line.
