---
title: Pointers and functions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Passing an address to a function lets it read or change the caller's data without copying it.

## The pointer is copied, the target is not

```cpp
#include <iostream>
using namespace std;

void increase(int* p) {
    if (p != nullptr) {
        (*p)++;               // change what p points to
    }
}

int main() {
    int score = 10;
    increase(&score);         // pass the address
    cout << score << endl;
    return 0;
}
```

```text
11
```

## Swapping with pointers

```cpp
#include <iostream>
using namespace std;

void swapValues(int* a, int* b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main() {
    int x = 1, y = 2;
    swapValues(&x, &y);
    cout << x << " " << y << endl;
    return 0;
}
```

```text
2 1
```

## Arrays arrive as pointers

```cpp
#include <iostream>
using namespace std;

int total(const int* data, int size) {
    int sum = 0;
    for (int i = 0; i < size; i++) sum += data[i];
    return sum;
}

int main() {
    int values[] = {5, 10, 15};
    cout << total(values, 3) << endl;
    return 0;
}
```

```text
30
```

The function has no way to know the length, so you pass it. `const` promises the data will not be changed.

## Changing the pointer itself

A pointer is passed **by value**. Assigning a new address inside the function does not affect the caller. To change the caller's pointer, pass `int*&` (a reference to a pointer) or `int**`.

## Pointer or reference?

| | Reference `T&` | Pointer `T*` |
| --- | --- | --- |
| Can be "nothing" | No | Yes (`nullptr`) |
| Can be re-pointed | No | Yes |
| Syntax | Like a normal variable | Needs `*` and `&` |

**Use a reference by default.** Use a pointer when "no object" is a meaningful choice, or when an existing interface requires it.

## Returning pointers

It is safe to return a pointer into data that outlives the function, such as an element of the caller's array. Never return the address of a local variable.

## Common mistakes

- **Passing the value instead of the address:** `increase(score)`.
- **Writing `*p++`** when you meant `(*p)++`.
- **Not checking for `nullptr`** when the caller may pass it.

## Check yourself

1. Write a function that sets two variables to zero through pointers.
2. Return a pointer to the largest element of an array.
3. Why can a function not find the size of an array from its pointer?

## Answers

1. `void reset(int* a, int* b) { *a = 0; *b = 0; }`, called as `reset(&x, &y)`.
2. It is safe, because the array belongs to the caller:

   ```cpp
   const int* largest(const int* data, int size) {
       if (size <= 0) return nullptr;
       const int* best = data;
       for (int i = 1; i < size; i++) {
           if (data[i] > *best) best = data + i;
       }
       return best;
   }
   ```

3. A pointer holds only one address. The length is not stored with it.
