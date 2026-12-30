---
title: Modulus operator
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The `%` operator gives the **remainder** left after integer division. It looks minor, and turns out to be one of the most useful tools you have.

## Think of sharing sweets

Share 17 sweets among 5 children. Each gets 3 (`17 / 5`), and 2 are left over (`17 % 5`). The two results are always linked:

`(a / b) * b + (a % b) == a`

## Five patterns worth knowing

```cpp
#include <iostream>
using namespace std;

int main() {
    int n = 4827;

    cout << (n % 2 == 0 ? "even" : "odd") << endl;   // 1. parity
    cout << (n % 3 == 0) << endl;                    // 2. divisible by 3?
    cout << n % 10 << endl;                          // 3. last digit
    cout << (n / 10) % 10 << endl;                   //    second from the end
    cout << (11 + 3) % 12 << endl;                   // 4. clock: 3 hours after 11
    for (int i = 0; i < 7; i++) cout << i % 3 << " "; // 5. cycling
    cout << endl;
    return 0;
}
```

```text
odd
1
7
2
2
0 1 2 0 1 2 0 
```

## Digit by digit

Combine `% 10` and `/ 10` to take a number apart:

```cpp
#include <iostream>
using namespace std;

int main() {
    int n = 4827, sum = 0;
    while (n > 0) {
        sum += n % 10;   // take the last digit
        n /= 10;         // remove it
    }
    cout << sum << endl;
    return 0;
}
```

```text
21
```

This pattern appears in many interview problems: reversing a number, checking palindromes and validating card numbers.

## Negative numbers

In C++ the result takes the sign of the **left** operand:

```cpp
-7 % 3    // -1
7 % -3    //  1
```

So test oddness with `n % 2 != 0`, not `n % 2 == 1`, which fails for negatives. To get a result that is always zero or positive, use `((a % m) + m) % m`.

## Rules

- Both operands must be integers. For decimals, use `fmod` from `<cmath>`.
- `x % 0` is undefined behaviour, like division by zero.

## Common mistakes

- **Mixing up `/` and `%`.**
- **Using `%` on a `double`.**
- **Forgetting negative inputs.**

## Check yourself

1. What is `100 % 7`?
2. What day is 100 days after a Monday?
3. Write a program that counts the digits of a positive number.

## Answers

1. `2`, because 14 × 7 is 98.
2. Wednesday. `100 % 7` is 2, so it is two days after Monday.
3. Remove one digit at a time:

   ```cpp
   int n = 4827, digits = 0;
   while (n > 0) {
       digits++;
       n /= 10;
   }
   cout << digits << endl;   // 4
   ```
