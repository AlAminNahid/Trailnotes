---
title: Pointer operations
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Besides following a pointer, you can reassign it, compare it and move it through memory.

## Reassign

```cpp
int a = 1, b = 2;
int* p = &a;
p = &b;        // now points at b; a is untouched
```

## Pointer arithmetic

Adding 1 to a pointer moves it by **one element**, not one byte. An `int*` moves 4 bytes, a `double*` moves 8. The compiler does the multiplication for you.

```cpp
#include <iostream>
using namespace std;

int main() {
    int nums[] = {10, 20, 30, 40};
    int* p = nums;              // address of the first element

    cout << *p << endl;
    cout << *(p + 2) << endl;
    p++;
    cout << *p << endl;

    int* last = nums + 3;
    cout << last - p << endl;   // distance in elements
    return 0;
}
```

```text
10
30
20
2
```

## Arrays and pointers

In most expressions an array name **converts** to a pointer to its first element. So `nums[i]` means exactly `*(nums + i)`. They are still different things: the array is the storage itself, and `sizeof(nums)` gives the whole array.

## Walking an array

```cpp
#include <iostream>
using namespace std;

int main() {
    int nums[] = {10, 20, 30, 40};
    int sum = 0;
    for (int* p = nums; p != nums + 4; p++) {
        sum += *p;
    }
    cout << sum << endl;
    return 0;
}
```

```text
100
```

`nums + 4` points **one past the end**. You may compare with it, but must never dereference it. C++ library iterators work the same way, so this idea returns often.

## Precedence

| Expression | Meaning |
| --- | --- |
| `*p++` | Use the value, then move the pointer |
| `(*p)++` | Increase the value |
| `*++p` | Move, then use the value |

If you have to think about it, use two statements.

## The rules

Arithmetic is only valid **within one array** (plus the one-past-end position). Subtracting or ordering pointers into unrelated objects is meaningless. `==` and `!=` are fine for any two pointers of compatible type.

## Common mistakes

- **Walking past the end.**
- **Comparing `p == q` expecting equal values.** It compares addresses. Use `*p == *q`.
- **Adding two pointers.** It is not allowed.

## Check yourself

1. Print an array backwards using a pointer.
2. What is `*(nums + 1) + 1` for the array above?
3. Why is `*(nums + 4)` wrong although `nums + 4` is allowed?

## Answers

1. Start one past the end and step back before reading:

   ```cpp
   int nums[] = {10, 20, 30, 40};
   for (int* p = nums + 4; p != nums; ) {
       p--;
       cout << *p << " ";
   }
   ```

2. `21`. It reads 20, then adds 1.
3. `nums + 4` is only a position, one past the end, and may be used for comparing. No element lives there, so reading it is undefined behaviour.
