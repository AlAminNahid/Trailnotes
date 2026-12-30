---
title: Pointer types
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Every pointer has a type, which says what is at the address. That tells the compiler how many bytes to read and how far `p + 1` moves.

```cpp
int*    a;   // points to an int
double* b;   // points to a double
char*   c;   // points to a char
```

The pointers themselves are all the same size (8 bytes on a 64-bit system). What differs is what they point to.

## Kinds you will meet

| Kind | Meaning |
| --- | --- |
| Null pointer | Points to nothing, on purpose |
| Wild pointer | Never initialized: dangerous |
| Dangling pointer | Points to memory that no longer exists |
| `void*` | Address of unknown type |
| Pointer to pointer | Holds the address of a pointer |
| Function pointer | Holds the address of a function |

## Dangling pointers

```cpp
int* bad() {
    int local = 5;
    return &local;     // local is destroyed when the function ends
}
```

The address survives, the variable does not. Never return the address of a local variable.

## Pointer to pointer, function pointer

```cpp
#include <iostream>
using namespace std;

int twice(int n) { return n * 2; }

int main() {
    int x = 7;
    int* p = &x;
    int** pp = &p;              // two steps to reach x
    cout << **pp << endl;

    int (*op)(int) = twice;     // op can hold a function
    cout << op(21) << endl;
    return 0;
}
```

```text
7
42
```

## const and pointers

Read the declaration from **right to left**:

| Declaration | Can change the value? | Can change the pointer? |
| --- | --- | --- |
| `int* p` | Yes | Yes |
| `const int* p` | No | Yes |
| `int* const p` | Yes | No |
| `const int* const p` | No | No |

`const int*` is common in function parameters: "I will look, but not touch."

## Going deeper: smart pointers

Modern C++ prefers objects that free memory automatically: `std::unique_ptr` for a single owner and `std::shared_ptr` for shared ownership, both from `<memory>`. A **raw pointer** is then used only to look at something that someone else owns. This clear idea of **ownership** prevents most pointer bugs.

## Common mistakes

- **Returning the address of a local.**
- **Using a pointer after `delete`.**
- **Mixing types**, such as assigning a `double*` to an `int*`.

## Check yourself

1. Which `const` form stops you changing the value but lets you re-point?
2. What makes a pointer "dangling"?
3. Who owns the memory behind a `unique_ptr`?

## Answers

1. `const int* p`.
2. The memory it points to no longer exists, but the pointer still holds the address.
3. The `unique_ptr` itself. It frees the memory when it is destroyed.
