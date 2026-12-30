---
title: Types of loops
reviewed: 2026-12-30
reviewEveryMonths: 12
---

C++ has four loop forms. Any repetition could be written with any of them, so choose the one that shows your **intention** most clearly.

| Loop | Condition checked | Best when |
| --- | --- | --- |
| `for` | Before each pass | You know the count |
| `while` | Before each pass | You repeat until something changes |
| `do-while` | After each pass | The body must run at least once |
| Range `for` | Once per element | You visit every item of a collection |

## `for`

```cpp
for (initialization; condition; update) { }
```

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 0; i < 10; i += 3) {
        cout << i << " ";
    }
    cout << endl;
    return 0;
}
```

```text
0 3 6 9 
```

## `while`

Use it when the number of passes depends on what happens:

```cpp
#include <iostream>
using namespace std;

int main() {
    int money = 10, years = 0;
    while (money < 100) {
        money *= 2;
        years++;
    }
    cout << money << " after " << years << " years" << endl;
    return 0;
}
```

```text
160 after 4 years
```

## `do-while`

The body runs first, then the test. It suits menus and input checking:

```cpp
#include <iostream>
using namespace std;

int main() {
    int choice;
    do {
        cout << "Enter 1 to 5: ";
        if (!(cin >> choice)) return 1;
    } while (choice < 1 || choice > 5);
    cout << "You chose " << choice << endl;
    return 0;
}
```

Note the **semicolon** after `while (...)`.

## Range-based `for`

The modern way to read every element, with no index and no off-by-one error:

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks[] = {70, 85, 90};
    for (int m : marks) {
        cout << m << " ";
    }
    cout << endl;
    return 0;
}
```

```text
70 85 90 
```

Here `m` is a **copy**. Use `int& m` to change the elements, and `const auto&` to read large objects without copying.

## From experience

Prefer the range `for` when you do not need the position. Use an index `for` when you do. Use `while` for "until the file ends" or "until the user quits".

## Common mistakes

- **Missing the semicolon** of a `do-while`.
- **Changing the loop counter inside a `for` body.**
- **Using `int m` and expecting the array to change.**

## Check yourself

1. Which loop fits "ask for a password until correct"?
2. Double every element of an array with a range `for`.
3. Rewrite the `while` money example as a `for` loop. Is it clearer?

## Answers

1. A `do-while`, because the question must be asked at least once.
2. `for (int& m : marks) m *= 2;`. The `&` is essential.
3. One version:

   ```cpp
   int money = 10, years = 0;
   for (; money < 100; money *= 2) {
       years++;
   }
   ```

   Most people find the `while` clearer, because the number of passes is not known in advance.
