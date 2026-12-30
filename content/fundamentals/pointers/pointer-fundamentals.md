---
title: Pointer fundamentals
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **pointer** is a variable whose value is a **memory address**. Instead of holding data, it says where the data is.

Pointers have a reputation for being hard. They are not, if you keep one picture clearly in mind.

## Addresses

Every byte of memory has a number. A variable lives at some address, and the `&` operator tells you which.

## Think of a house and its address

The house is the variable. What is inside is the value. The written address on a slip of paper is the pointer. Copying the slip does not copy the house, and anyone holding the slip can go and change what is inside.

## Two operators

| Operator | Reads as | Meaning |
| --- | --- | --- |
| `&x` | "address of x" | Where `x` lives |
| `*p` | "value at p" | Go to the address in `p` |

```cpp
#include <iostream>
using namespace std;

int main() {
    int age = 20;
    int* p = &age;          // p holds the address of age

    cout << age << endl;
    cout << *p << endl;     // follow the pointer

    *p = 25;                // write through the pointer
    cout << age << endl;
    return 0;
}
```

```text
20
20
25
```

```text
   p                  age
[ address of age ] ---> [ 25 ]
```

Using `*p` to reach the value is called **dereferencing**. Note that `*` has two jobs: in `int* p` it declares a pointer, and in `*p` it follows one.

## Null: pointing at nothing

```cpp
int* p = nullptr;       // deliberately points nowhere

if (p != nullptr) {     // check before following
    cout << *p;
}
```

Dereferencing a null pointer is undefined behaviour, usually a crash. An **uninitialized** pointer is worse, because it holds a random address and may silently damage something. **Always initialize pointers.**

## Why pointers exist

- To let a function change the caller's data.
- To work with memory requested while the program runs.
- To build linked structures such as lists and trees.
- To pass large data without copying it.

## From experience

Draw boxes and arrows. When pointer code confuses you, a sketch usually solves it in a minute, and experienced developers still do it.

## Common mistakes

- **Using an uninitialized pointer.**
- **Confusing `p` (the address) with `*p` (the value).**
- **Declaring `int* a, b;`** and expecting two pointers. Only `a` is one.

## Check yourself

1. After `int x = 5; int* p = &x; *p = *p + 1;`, what is `x`?
2. What is the difference between `p = &y;` and `*p = y;`?
3. Why set unused pointers to `nullptr`?

## Answers

1. `6`.
2. `p = &y` makes `p` point to `y`. `*p = y` copies the value of `y` into whatever `p` already points to.
3. A null pointer can be tested for. An uninitialized one looks valid and points to a random place.
