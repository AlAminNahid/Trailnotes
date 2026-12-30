---
title: Scope of variables (local and global)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The **scope** of a name is the part of the program where that name can be used. A related idea, **lifetime**, is how long the value exists in memory. Good programmers keep both as small as possible.

## Think of rooms in a house

A note on your bedroom desk is visible only in your room. A notice in the hallway is visible to everyone. Private notes are safer: nobody else can scribble on them.

## Local and global

- A **local** variable is declared inside a block `{ }`. It is visible from its declaration to the end of that block, and it is destroyed there.
- A **global** variable is declared outside every function. It is visible from its declaration to the end of the file, and lives as long as the program.

```cpp
#include <iostream>
using namespace std;

int visits = 100;                  // global

void show() {
    int bonus = 5;                 // local to show()
    cout << visits + bonus << endl;
}

int main() {
    show();
    {
        int inner = 7;             // local to this block
        cout << inner << endl;
    }
    // cout << inner;              // error: inner no longer exists
    // cout << bonus;              // error: bonus belongs to show()
    return 0;
}
```

```text
105
7
```

## Shadowing

An inner variable can reuse an outer name. The inner one hides the outer one:

```cpp
#include <iostream>
using namespace std;

int x = 1;

int main() {
    int x = 2;
    {
        int x = 3;
        cout << x << " ";
    }
    cout << x << " " << ::x << endl;   // ::x means the global x
    return 0;
}
```

```text
3 2 1
```

It is legal and confusing. Compile with `-Wshadow` to be warned about it.

## Going deeper: static local variables

A `static` local keeps its value between calls. Its **scope** is local but its **lifetime** is the whole program:

```cpp
#include <iostream>
using namespace std;

int nextTicket() {
    static int number = 0;   // initialized only once
    number++;
    return number;
}

int main() {
    cout << nextTicket() << " ";
    cout << nextTicket() << " ";
    cout << nextTicket() << endl;
    return 0;
}
```

```text
1 2 3
```

This shows clearly that scope and lifetime are different things.

## Why global variables are risky

- Any line in the program can change them, so a wrong value is hard to trace.
- Functions that depend on them cannot be tested in isolation.
- In programs that do several things at once, two parts can change one at the same time.

Global **constants** are fine, because they never change.

## From experience

Give a value the smallest scope that works. Pass what a function needs as parameters and return the result. When you read such a function, everything it depends on is in front of you.

## Common mistakes

- **Using a variable outside its block** ("not declared in this scope").
- **Declaring a new variable when you meant to assign.** Writing `int total = 5;` inside a block creates a second `total`; the outer one stays unchanged.
- **Using globals to avoid passing parameters.**

## Check yourself

1. In the first example, which variables are local and which is global?
2. What would `nextTicket()` return each time without `static`?
3. Why is a global constant safer than a global variable?

## Answers

1. `visits` is global. `bonus` is local to `show()`, and `inner` is local to the inner block.
2. Always `1`. The variable would be created again, starting at 0, on every call.
3. Nothing can change it, so every part of the program can rely on its value.
