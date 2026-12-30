---
title: Multi-file programs
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Real programs consist of tens or thousands of files. Splitting a program well means that you can find things, change one part without breaking others, and rebuild quickly.

## Think of a kitchen

Knives in one drawer, plates in a cupboard, spices on a shelf. Everything could go in one big box, but cooking would be miserable.

## How to split

Give each file **one subject**. A typical small project:

```text
quiz/
├── CMakeLists.txt        how to build it
├── src/
│   ├── main.cpp          starts the program, very short
│   ├── question.h        the Question type
│   ├── question.cpp
│   ├── quiz.h            the rules of the game
│   └── quiz.cpp
└── tests/
    └── quiz_test.cpp
```

Good signs: you can say what a file is for in one short sentence, and `main.cpp` reads like a summary.

## Which way dependencies point

```text
main  -->  quiz  -->  question
```

`main` knows `quiz`, and `quiz` knows `question`, but never the other way round. If two headers include each other, neither can be understood alone, and the build often fails. Usually it means that something they share belongs in a third file.

## What happens in a build

1. Each `.cpp` file is compiled **by itself** into an object file (`.o`).
2. The **linker** joins the object files into one program.

```bash
g++ -std=c++20 -Wall -c src/main.cpp -o main.o
g++ -std=c++20 -Wall -c src/quiz.cpp -o quiz.o
g++ -std=c++20 -Wall -c src/question.cpp -o question.o
g++ main.o quiz.o question.o -o quiz
```

`-c` means "compile only, do not link". If you change `quiz.cpp`, only `quiz.o` has to be built again. On a large project this saves many minutes.

## Let a tool do it: CMake

Nobody types those commands for a hundred files. A **build tool** works out what has changed. In C++ the most common is **CMake**. A complete `CMakeLists.txt` can be this small:

```cmake
cmake_minimum_required(VERSION 3.20)
project(quiz)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(quiz
    src/main.cpp
    src/quiz.cpp
    src/question.cpp
)
```

```bash
cmake -B build
cmake --build build
./build/quiz
```

The first command prepares a `build` folder. The second compiles, and later rebuilds only what is needed. Editors such as CLion, Visual Studio and VS Code understand this file directly.

## Compiler errors and linker errors

| | Compiler error | Linker error |
| --- | --- | --- |
| Looks like | `file.cpp:12: error: ...` | `undefined reference to ...` |
| Has a line number | Yes | Usually not |
| Typical cause | A mistake in one file | A missing `.cpp`, or a body never written |

## Going deeper: other people's code

Real projects use libraries. **vcpkg** and **Conan** are package managers that download and build them for you, as `npm` does for JavaScript. And from your very first project, keep the code in **Git**, so that every change is recorded and can be undone. Do not put the `build` folder in Git, because it can always be created again.

## From experience

Do not begin with ten empty files. Start with one, and split when you notice two subjects in it, or when scrolling becomes annoying. Splitting along real boundaries is easier once you can see them.

## Common mistakes

- **One file called `utils`** that collects everything.
- **Splitting by kind**, such as all structs in one file, instead of by subject.
- **Adding a new `.cpp` and forgetting `CMakeLists.txt`.** The result is a linker error.
- **Headers that include each other.**

## Check yourself

1. Why does changing one `.cpp` file not require rebuilding everything?
2. You see "undefined reference to `loadQuestions()`". Name two possible causes.
3. How would you split a program that manages books, members and loans?

## Answers

1. Each `.cpp` is compiled separately. Only its object file is rebuilt, and then the program is linked again.
2. The file containing its body is not part of the build, or the body was never written. A different parameter list or namespace also causes it.
3. For example `book`, `member` and `loan`, each with a `.h` and a `.cpp`, plus a `library` that uses them and a short `main.cpp`.
