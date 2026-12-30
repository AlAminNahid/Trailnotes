---
title: What is a programming language?
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **programming language** is a formal language for writing instructions that a computer can carry out. It has a fixed vocabulary and strict rules, so that every correct sentence has one defined meaning. C++, Python, Java and JavaScript are all examples.

## Why not plain English?

Human language is ambiguous. "I saw the man with the telescope" could mean that you used a telescope, or that the man was holding one. People settle this from context. A computer cannot, so it needs a language where each instruction means exactly one thing.

## What the processor actually understands

A processor runs only **machine code**: numbers that stand for very small operations, such as "copy this value" or "add these two". Writing machine code by hand is slow and easy to get wrong, so languages were built in layers on top of it.

| Level | Example | What it looks like | Trade-off |
| --- | --- | --- | --- |
| Machine code | binary | `10110000 01100001` | Runs directly, unreadable to people |
| Assembly | x86, ARM | `mov al, 61h` | Full control, tied to one processor type |
| High level | C++, Python, Java | `total = price * quantity` | Readable and portable, needs translation |

**Abstraction** is the word for this. A higher-level language hides details so that you can think about your problem instead of the hardware.

## The same task in two languages

Python:

```python
print("Hello")
```

C++:

```cpp
#include <iostream>

int main() {
    std::cout << "Hello";
    return 0;
}
```

C++ asks you to say more. In return it gives you close control over memory and speed, which is why it is used in games, browsers, databases and operating systems. It is also a strong teaching language, because it does not hide the ideas you need to learn.

## Syntax and semantics

Two words you will hear for the rest of your career:

- **Syntax** is the grammar: where the brackets and semicolons go. The translator checks it for you.
- **Semantics** is the meaning: what the instruction actually does. You are responsible for it.

`total = price + quantity;` has perfect syntax. If you meant to multiply, its semantics are wrong, and no tool can know that.

## Going deeper: ways languages differ

- **Static or dynamic typing.** In C++ and Java, the type of each variable is fixed and checked before the program runs. In Python and JavaScript, types are checked while it runs.
- **Memory management.** C++ lets you control when memory is freed. Java and Python do it for you with a garbage collector.
- **Paradigm.** This is the style a language encourages: **procedural** (a sequence of steps), **object oriented** (objects that hold data and behaviour), or **functional** (building results by combining functions). C++ supports all three.

## From experience

There is no best language, only a language that suits a job. Professionals often use several. What makes the second one easy is that variables, conditions, loops, functions and data structures work on the same ideas everywhere. Learn those ideas well and syntax becomes a few days of adjustment.

## Common mistakes

- **Spending weeks choosing a first language.** Pick one and start.
- **Learning three at once.** You will mix up their rules and master none.
- **Copying code you cannot explain.** If you cannot say what a line does, stop and find out.

## Check yourself

1. Why can a computer not run instructions written in everyday English?
2. What is the difference between syntax and semantics? Give your own example of each kind of mistake.
3. What does a high-level language hide from you, and why is that helpful?

## Answers

1. Everyday language is ambiguous, and a computer cannot use context or common sense to choose the right meaning.
2. Syntax is the grammar, semantics is the meaning. A missing `;` is a syntax mistake. Adding where you should multiply is a semantic one.
3. It hides hardware details such as processor instructions and memory addresses, so you can think about the problem and run the code on different machines.
