---
title: Using a debugger
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Debugging** is finding out why a program does not do what you expected. A **debugger** is a tool that pauses a running program, so you can look at its variables and move through it one line at a time.

## Think of a slow-motion replay

At full speed you only see that the goal was missed. In slow motion you see exactly when the player slipped.

## Debugging is an experiment

Do not guess and change things. Follow these steps:

1. **Reproduce it.** Find an input that fails every time.
2. **Make it small.** Remove everything that is not needed to show the bug.
3. **Form a theory.** "I think `count` is wrong after the loop."
4. **Check it** with a print or a debugger.
5. **Fix the cause**, not the symptom, and test again.

## The simplest tool: printing

This function should return the average, but gives `2` instead of `2.5`:

```cpp
#include <iostream>
using namespace std;

double average(int a, int b) {
    int sum = a + b;
    cerr << "sum = " << sum << endl;    // temporary: is the sum right?
    return sum / 2;
}

int main() {
    cout << average(2, 3) << endl;
    return 0;
}
```

The screen shows `sum = 5` and then `2`. The sum is right, so the fault must be **after** it: `sum / 2` divides two integers. The fix is `sum / 2.0`.

`cerr` is like `cout`, but meant for errors and diagnostics. Its text appears at once and stays separate from the program's real output.

## What a debugger adds

| Feature | What it does |
| --- | --- |
| **Breakpoint** | Pauses when a chosen line is reached |
| **Step over** | Runs the current line, then pauses again |
| **Step into** | Enters the function being called |
| **Step out** | Finishes this function and pauses in the caller |
| **Watch** | Shows a variable's value as it changes |
| **Call stack** | Shows which function called which |

Editors such as VS Code, Visual Studio, CLion and Xcode offer these as buttons. Click beside a line number to set a breakpoint, then start in debug mode.

## In the terminal

Build with `-g`, which stores the information a debugger needs, then start `gdb` (Linux) or `lldb` (macOS):

```bash
g++ -std=c++20 -g -Wall bug.cpp -o bug
gdb ./bug
```

The short commands are the same in both: `b average` sets a breakpoint, `r` runs, `n` goes to the next line, `s` steps into, `p sum` prints a variable and `q` quits.

## Going deeper: let the compiler watch for you

**Sanitizers** add checks while the program runs:

```bash
g++ -std=c++20 -g -fsanitize=address,undefined bug.cpp -o bug
```

Reading past the end of an array now stops the program and names the exact line, instead of silently giving a strange number. For a beginner this is one of the most valuable flags there is.

## From experience

- **Explain the code aloud**, line by line, to a colleague or even a toy duck. You often hear the mistake before you finish. It is called rubber duck debugging.
- **Ask what changed.** If it worked yesterday, compare with yesterday.
- **Take a break.** Many bugs are solved away from the screen.

## Common mistakes

- **Changing several things at once.** You will not know which one helped.
- **Assuming a part is correct** without checking it. The bug is usually there.
- **Leaving debug prints** in the finished code.

## Check yourself

1. What is a breakpoint?
2. When do you choose "step into" and when "step over"?
3. A loop prints one item too many. What would you watch?

## Answers

1. A marked line where the debugger pauses the program before running it.
2. Step into when you suspect the function being called. Step over when you trust it and only want its result.
3. The loop counter and the condition, especially on the last pass. The cause is probably `<=` where `<` is needed.
