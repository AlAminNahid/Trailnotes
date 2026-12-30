---
title: What is a program?
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **program** is a precise set of instructions that tells a computer how to turn some input into a useful result. **Programming** is the work of designing those instructions, writing them in a language, and making sure they behave correctly.

The second half of that definition matters. Typing code is the visible part of the job. Deciding *what* the computer should do, and proving that it does it, is the real skill.

## The mental model

A computer is a machine that can do a small number of very simple things, extremely fast:

- **Store** a value in memory.
- **Read** that value back.
- **Calculate** with values (add, compare and so on).
- **Decide** which instruction comes next.
- **Communicate** with the outside world: keyboard, screen, disk, network.

Every program you have ever used, from a calculator to a video game, is built by combining these few actions millions of times. Your job as a programmer is to combine them in the right order.

## A recipe, with one important difference

A recipe lists steps for a cook. A program lists steps for a computer. The difference is that a cook uses common sense and a computer has none.

If a recipe forgets to say "switch on the stove", the cook does it anyway. A computer does **exactly what is written**, even when that is obviously not what you meant. It does not guess, and it does not get bored or take shortcuts.

## Your instructions, as code

In plain words, a greeting program looks like this:

1. Ask for the person's name.
2. Remember the name.
3. Greet the person by name.

In C++:

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name;                      // a place in memory for the name
    cout << "What is your name? ";    // 1. ask
    cin >> name;                      // 2. remember
    cout << "Hello, " << name << endl; // 3. greet
    return 0;
}
```

If you type `Sara`, it prints `Hello, Sara`. Do not worry about the symbols yet. Notice that each plain step became one line of code, and that the order of the lines is the order of the steps.

## The life of a program

1. **The problem.** Someone needs something done.
2. **The plan.** You work out the steps in plain language.
3. **The source code.** You write the steps in a programming language.
4. **Translation.** A tool converts your code into instructions the processor understands.
5. **Execution.** The computer loads the program into memory and runs it.
6. **Testing and fixing.** You check the results and correct what is wrong.
7. **Maintenance.** Real software keeps changing for years after the first version.

Beginners tend to jump from step 1 to step 3. Experienced developers spend a surprising amount of time on step 2, because a mistake in the plan is far cheaper to fix than a mistake in finished code.

## Going deeper: a program and a process

A **program** is a file sitting on your disk. It does nothing by itself. When you run it, the operating system copies it into memory and gives it processor time. That running copy is called a **process**. If you open the same program twice, you have one program and two processes, each with its own memory.

## From experience

Code is read far more often than it is written, mostly by people: your teammates, and you six months later. A good program is not only one that works. It is one that another person can understand and safely change.

## Common mistakes

- **Treating programming as memorising syntax.** Syntax can be looked up. Breaking a problem into exact steps is what you are really learning.
- **Assuming the computer knows what you meant.** It only knows what you wrote.
- **Reading without typing.** You learn to program the way you learn to swim: by doing it.

## Check yourself

1. Write instructions for brushing your teeth, for someone who does only what you say. Which steps did you nearly forget?
2. Name three programs you used today. For each, what was the input and what was the output?
3. In your own words, what is the difference between a program and a process?

## Answers

1. There is no single answer. Commonly forgotten steps are opening the tube, wetting the brush, turning off the tap and saying when to stop. A computer would need every one.
2. For example, a messaging app: the input is what you type, and the output is the message on both screens. A calculator: the input is the keys, and the output is the result.
3. A program is a file on the disk. A process is that program while it is running, with its own memory.
