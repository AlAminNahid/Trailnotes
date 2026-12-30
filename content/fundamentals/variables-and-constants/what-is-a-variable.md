---
title: What is a variable?
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **variable** is a named piece of memory that holds a value of a particular type. Your program uses the name to read the value and to replace it.

Without variables a program would calculate something and immediately lose it.

## Think of a labelled box

The label is the **name**. The shape of the box decides what fits inside: that is the **type**. What is in the box right now is the **value**. You can replace the contents many times, but the box and its label stay.

## What is really happening

The computer's memory is a very long row of numbered cells, each holding one **byte** (8 bits). The number of a cell is its **address**. When you write `int score = 10;`:

1. Enough bytes for an `int` are reserved (normally 4).
2. The name `score` is connected to that location.
3. The value `10` is written there in binary.

You work with the name, and the compiler handles the address. You will meet addresses directly when you study pointers.

## Four things every variable has

| Property | For `int score = 10;` |
| --- | --- |
| Name | `score` |
| Type | `int` |
| Value | `10` |
| Address | Somewhere in memory, chosen for you |

## Assignment is not equality

```cpp
#include <iostream>
using namespace std;

int main() {
    int score = 10;
    cout << score << endl;

    score = 25;            // replace the value
    score = score + 5;     // read 25, add 5, store 30
    cout << score << endl;
    return 0;
}
```

```text
10
30
```

In mathematics, `score = score + 5` is impossible. In programming, `=` means **"work out the right side, then store it in the left side"**. Always read it right to left.

## Copies are independent

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 5;
    int b = a;     // b receives a copy of the value
    a = 9;         // changing a does not touch b
    cout << a << " " << b << endl;
    return 0;
}
```

```text
9 5
```

`b = a` is not a permanent link. It copies the value at that moment. Understanding this now will save you confusion when you reach functions and pointers.

## Going deeper: swapping two values

To exchange two boxes you need a third, or one value is destroyed:

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 1, b = 2;
    int temp = a;    // save a
    a = b;
    b = temp;
    cout << a << " " << b << endl;
    return 0;
}
```

```text
2 1
```

In real code you would call `std::swap(a, b)`, but knowing why `temp` is needed is what matters.

## From experience

A variable should mean **one thing** for its whole life. Reusing `x` for a price, then a count, then a result is a reliable source of bugs. Make a new, well named variable instead. They cost almost nothing.

## Common mistakes

- **Reading a variable before giving it a value.**
- **Writing `10 = score;`.** The left side must be something that can store a value.
- **Expecting an earlier result to update itself.** After `total = price * 2;`, changing `price` does not change `total`.

## Check yourself

1. After `int lives = 3; lives = lives - 1;`, what is in `lives`?
2. What is wrong with swapping using only `a = b; b = a;`?
3. Trace `int x = 4; int y = x * x; x = 1;`. What are `x` and `y`?

## Answers

1. `2`.
2. After `a = b`, the old value of `a` is gone, so `b = a` just copies `b` back. Both end up with the original value of `b`.
3. `x` is 1 and `y` is 16. Changing `x` later does not affect `y`.
