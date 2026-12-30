---
title: Memory management
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A program uses memory in different regions, and knowing which is which explains a large number of bugs.

## Stack and heap

| | Stack | Heap |
| --- | --- | --- |
| Holds | Local variables, function calls | Memory you request at run time |
| Freed | Automatically, at the end of the block | When it is released |
| Size | Small (often a few megabytes) | Large |
| Speed | Very fast | Slower |

Think of the stack as your desk, cleared automatically, and the heap as a rented warehouse, where you must return what you rent.

## new and delete

```cpp
#include <iostream>
using namespace std;

int main() {
    int* one = new int(42);       // one int on the heap
    int size = 3;
    int* many = new int[size]{1, 2, 3};

    cout << *one << " " << many[2] << endl;

    delete one;                   // match new with delete
    delete[] many;                // match new[] with delete[]
    one = nullptr;
    many = nullptr;
    return 0;
}
```

```text
42 3
```

The heap is for data whose size is known only at run time, that is too large for the stack, or that must live on after the function returns.

## Four classic errors

| Error | What happens |
| --- | --- |
| **Memory leak** | Never freed; the program slowly grows |
| **Dangling pointer** | Used after being freed |
| **Double delete** | Freed twice; crash or corruption |
| **Wrong form** | `delete` used on `new[]` |

All four are hard to find, because the failure often appears far from the cause.

## The modern solution: RAII

**RAII** (Resource Acquisition Is Initialization) means an object owns the resource and releases it automatically when the object is destroyed. You then rarely write `delete`.

```cpp
#include <iostream>
#include <memory>
#include <vector>
using namespace std;

int main() {
    auto score = make_unique<int>(90);   // freed automatically
    vector<int> data(3, 7);              // manages its own heap memory

    cout << *score << " " << data[0] << endl;
    return 0;
}
```

```text
90 7
```

No `delete`, no leak, even if the function exits early.

## From experience

In new code: use local variables first, then `std::vector` and `std::string`, then `std::unique_ptr`, and `std::shared_ptr` only when ownership is truly shared. Write `new` and `delete` yourself to learn how it works, or inside low-level libraries. Tools such as AddressSanitizer (`-fsanitize=address`) find memory errors automatically.

## Common mistakes

- **Forgetting `delete`**, especially on an early `return`.
- **Using memory after freeing it.**
- **Creating a huge local array** and overflowing the stack.

## Check yourself

1. Why does a local variable not need `delete`?
2. What is the bug in `int* p = new int; p = new int; delete p;`?
3. How does `unique_ptr` prevent a leak?

## Answers

1. It lives on the stack, and is removed automatically at the end of its block.
2. The first `int` is leaked. Its address was overwritten, so it can never be freed.
3. Its destructor frees the memory when the `unique_ptr` is destroyed, even if the function ends early.
