---
title: Looping concepts
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A few patterns appear in almost every program that uses loops. Learn to recognise them and many problems become familiar.

## 1. Accumulating, counting, finding the best

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks[] = {55, 90, 38, 72};
    int sum = 0, passed = 0, highest = marks[0];

    for (int m : marks) {
        sum += m;                       // accumulate
        if (m >= 40) passed++;          // count
        if (m > highest) highest = m;   // track the best
    }
    cout << sum << " " << passed << " " << highest << endl;
    return 0;
}
```

```text
255 3 90
```

Declare these **before** the loop. Inside it, they would reset on every pass. Start `highest` from a real element, not `0`.

## 2. Nested loops

The inner loop runs completely for each pass of the outer one, like minutes within hours.

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int row = 1; row <= 4; row++) {
        for (int col = 1; col <= row; col++) {
            cout << "*";
        }
        cout << endl;
    }
    return 0;
}
```

```text
*
**
***
****
```

To design a pattern, ask: how many rows? What does row `r` contain?

## 3. The cost of nesting

Two nested loops over `n` items do about `n × n` work. For 100 items that is 10,000 steps; for 100,000 it is 10 billion. This is your first taste of **time complexity**, which the Data Structures and Algorithms roadmap covers properly.

## 4. Off-by-one errors

| Loop | Values of `i` | Passes |
| --- | --- | --- |
| `i = 0; i < n` | 0 to n-1 | n |
| `i = 0; i <= n` | 0 to n | n+1 |
| `i = 1; i <= n` | 1 to n | n |

`i < n` with a start of `0` matches array positions, so it is the usual choice.

## 5. Sentinel and input loops

Repeat until a special value or until input ends:

```cpp
int value, total = 0;
while (cin >> value && value != 0) {
    total += value;
}
```

`cin >> value` is false when reading fails, so this cannot spin forever on bad input.

## 6. Deliberate infinite loops

`while (true)` with a clear `break` suits servers, games and menus. Make sure the exit is easy to find.

## From experience

Do not calculate the same unchanging value on every pass. And never use a `double` as a loop counter: rounding can give you one pass more or fewer than expected. Count with integers.

## Common mistakes

- **Resetting a total inside the loop.**
- **`<=` with an array size.**
- **Forgetting the update.**

## Check yourself

1. Find the smallest value in an array.
2. Print the 5 times table, then all tables from 1 to 5.
3. Print a triangle that is upside down.

## Answers

1. Start from a real element:

   ```cpp
   int numbers[] = {8, 3, 5};
   int smallest = numbers[0];
   for (int n : numbers) {
       if (n < smallest) smallest = n;
   }
   cout << smallest << endl;
   ```

2. For one table, use the inner loop alone with `t = 5`. For all of them, nest the loops:

   ```cpp
   for (int t = 1; t <= 5; t++) {
       for (int i = 1; i <= 10; i++) {
           cout << t << " x " << i << " = " << t * i << endl;
       }
   }
   ```

3. Count the rows downwards:

   ```cpp
   for (int row = 4; row >= 1; row--) {
       for (int col = 1; col <= row; col++) cout << "*";
       cout << endl;
   }
   ```
