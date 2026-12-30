---
title: Function parameters
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Parameters** are a function's inputs. A **parameter** is the variable named in the definition. An **argument** is the actual value supplied in a call.

```cpp
int add(int a, int b);   // a and b are parameters
add(2, 3);               // 2 and 3 are arguments
```

Arguments are matched **by position**, so `divide(10, 2)` and `divide(2, 10)` mean different things.

## Pass by value: a copy

By default the function receives a **copy**. Changing it does not affect the original.

## Pass by reference: the original

With `&`, the parameter is another name for the caller's variable.

```cpp
#include <iostream>
using namespace std;

void byValue(int x)      { x = x + 1; }
void byReference(int& x) { x = x + 1; }

int main() {
    int n = 5;
    byValue(n);
    cout << n << endl;
    byReference(n);
    cout << n << endl;
    return 0;
}
```

```text
5
6
```

## Swapping needs references

```cpp
#include <iostream>
using namespace std;

void swapValues(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 1, y = 2;
    swapValues(x, y);
    cout << x << " " << y << endl;
    return 0;
}
```

```text
2 1
```

Remove the `&`s and only the copies are swapped.

## Const reference: read without copying

Copying a long string or a large list wastes time. A `const` reference gives access with no copy and no permission to change:

```cpp
void print(const string& title);
```

## Choosing

| You want to | Use |
| --- | --- |
| Read a small value (`int`, `double`, `char`) | By value |
| Read a large object | `const T&` |
| Modify the caller's variable | `T&` |

## Several results

A function returns one value, but that value can be a `struct`. This is usually clearer than several "output" reference parameters.

```cpp
struct MinMax { int low; int high; };
```

## Arrays are different

A raw array is not copied. The function receives the address of its first element, so changes are visible to the caller, and you must pass the size separately.

## From experience

If a function needs five or six parameters, it is probably doing too much, or some of them belong together in a `struct`. Readers cannot remember what the fourth `true` means.

## Common mistakes

- **Expecting a value parameter to change the original.**
- **Wrong argument order.**
- **Using `&` without needing it,** so callers cannot tell what might change.

## Check yourself

1. Write a function that doubles the caller's variable.
2. Why is `const string&` better than `string` for printing?
3. Which parameter style would you use for `applyDiscount(price)` returning a new price?

## Answers

1. `void doubleIt(int& n) { n *= 2; }`
2. It avoids copying the text, and promises not to change it.
3. By value: `double applyDiscount(double price)`. It is a small value, and the original should stay unchanged.
