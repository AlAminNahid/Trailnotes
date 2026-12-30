---
title: Bitwise operators
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Bitwise operators** work on the individual bits of an integer. Ordinary operators treat `12` as one number. Bitwise operators treat it as a row of switches: `1100`.

| Operator | Name | Result bit is 1 when |
| --- | --- | --- |
| `&` | AND | both bits are 1 |
| `\|` | OR | at least one bit is 1 |
| `^` | XOR | the bits are different |
| `~` | NOT | the bit was 0 |
| `<<` | Left shift | bits move left |
| `>>` | Right shift | bits move right |

## Think of a row of light switches

AND asks which switches are on in **both** rows. OR asks which are on in **either** row. XOR asks where the rows **differ**.

## AND, OR, XOR

Line the numbers up and work column by column:

```text
  1100   (12)        1100   (12)        1100   (12)
& 1010   (10)      | 1010   (10)      ^ 1010   (10)
  ----               ----               ----
  1000   (8)         1110   (14)        0110   (6)
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 12, b = 10;
    cout << (a & b) << endl;
    cout << (a | b) << endl;
    cout << (a ^ b) << endl;
    return 0;
}
```

```text
8
14
6
```

The brackets are required, because `<<` binds more tightly than `&`, `|` and `^`.

## Shifting

`x << 1` moves every bit one place left, which **doubles** the number. `x >> 1` moves right, which **halves** it and drops the remainder. In general `x << n` multiplies by 2 to the power `n`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int x = 5;                      // 101
    cout << (x << 1) << endl;       // 1010
    cout << (x << 3) << endl;       // 101000
    cout << (x >> 1) << endl;       // 10
    return 0;
}
```

```text
10
40
2
```

Yes, `<<` is the same symbol you use with `cout`. The library gave it a second meaning for streams. The types on each side decide which one you get.

## NOT

`~x` flips every bit. On a signed `int`, `~5` is `-6`, which looks odd until you remember two's complement: flipping gives `-x - 1`.

## Going deeper: flags in one number

A single integer can store many yes or no answers, one per bit. File permissions on Linux work this way:

```cpp
#include <iostream>
using namespace std;

int main() {
    const unsigned READ = 1;        // 001
    const unsigned WRITE = 2;       // 010
    const unsigned EXECUTE = 4;     // 100

    unsigned permissions = READ | WRITE;            // combine
    cout << permissions << endl;
    cout << boolalpha;
    cout << ((permissions & WRITE) != 0) << endl;   // test
    cout << ((permissions & EXECUTE) != 0) << endl;
    return 0;
}
```

```text
3
true
false
```

## From experience

You will meet bitwise code in hardware, graphics, networking, compression and interview questions. In ordinary business code, a few named `bool` variables are clearer. And never write `x << 1` to "speed up" a multiplication: compilers already do that, and `x * 2` says what you mean.

## Common mistakes

- **Using `&` for `&&`.** `&` compares bits and always evaluates both sides.
- **Using `^` as a power operator.** `2 ^ 3` is `1`.
- **Forgetting brackets.** `x & 1 == 0` means `x & (1 == 0)`. Write `(x & 1) == 0`.
- **Shifting too far.** Shifting by a negative amount, or by the full width of the type or more, is undefined behaviour.

## Check yourself

1. Work out `6 & 3`, `6 | 3` and `6 ^ 3` on paper.
2. What is `7 << 2`?
3. How would you check whether `permissions` contains `READ`?

## Answers

1. `110 & 011 = 010` (**2**), `110 | 011 = 111` (**7**), `110 ^ 011 = 101` (**5**).
2. 7 × 4 = **28**.
3. `(permissions & READ) != 0`.
