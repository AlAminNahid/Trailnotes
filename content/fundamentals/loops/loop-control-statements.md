---
title: Loop control statements
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Sometimes a loop should not run its normal course. C++ gives you `break`, `continue` and, inside functions, `return`.

| Statement | Effect |
| --- | --- |
| `break` | Leave the loop immediately |
| `continue` | Skip to the next iteration |
| `return` | Leave the whole function |

## Think of searching through keys

When you find the right key, you stop (`break`). When a key is obviously the wrong shape, you skip it and try the next (`continue`).

## `break`: stop when you have the answer

```cpp
#include <iostream>
using namespace std;

int main() {
    int numbers[] = {4, 9, 7, 12, 7};
    int position = -1;                 // -1 means "not found"
    for (int i = 0; i < 5; i++) {
        if (numbers[i] == 7) {
            position = i;
            break;                     // no need to look further
        }
    }
    cout << position << endl;
    return 0;
}
```

```text
2
```

## `continue`: skip the unwanted

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) continue;      // ignore even numbers
        if (i > 7) break;
        cout << i << " ";
    }
    cout << endl;
    return 0;
}
```

```text
1 3 5 7 
```

## A trap with `while`

In a `for` loop, `continue` still runs the update. In a `while` loop, it jumps straight to the condition and may skip your update:

```cpp
int i = 0;
while (i < 5) {
    if (i == 2) continue;   // i never changes again: infinite loop
    i++;
}
```

## Nested loops

`break` leaves only the **innermost** loop. To stop both, the clearest solution is to put the loops in a function and `return`:

```cpp
#include <iostream>
using namespace std;

bool hasPair(int target) {
    for (int a = 1; a <= 9; a++)
        for (int b = 1; b <= 9; b++)
            if (a * b == target) return true;
    return false;
}

int main() {
    cout << boolalpha << hasPair(56) << " " << hasPair(97) << endl;
    return 0;
}
```

```text
true false
```

## From experience

One or two early exits make a loop clearer. Many of them scattered through a long body make it hard to see when it stops. If that happens, move the work into a function.

## Common mistakes

- **Skipping the update with `continue`.**
- **Expecting `break` to leave all loops.**
- **Confusing `break` in a `switch`** inside a loop: it leaves the switch, not the loop.

## Check yourself

1. Find the first number from 100 upward that is divisible by 17.
2. Sum 1 to 20, skipping multiples of 3.
3. Why is `return` often better than a flag variable for nested loops?

## Answers

1. It is 102:

   ```cpp
   for (int n = 100; ; n++) {
       if (n % 17 == 0) {
           cout << n << endl;
           break;
       }
   }
   ```

2. The result is 147:

   ```cpp
   int sum = 0;
   for (int i = 1; i <= 20; i++) {
       if (i % 3 == 0) continue;
       sum += i;
   }
   cout << sum << endl;
   ```

3. It leaves every loop at once. A flag has to be set, and then checked in each outer loop.
