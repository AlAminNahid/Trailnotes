---
title: Common bit tricks
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A few small bit patterns appear again and again in real code and interview questions. Each one is a combination of the operators you already know. Learn **why** each works, not only what it looks like.

## The key tool: a mask

A **mask** is a number with a 1 in exactly the positions you care about. `1 << n` creates a mask for bit `n`, where the rightmost bit is number 0.

| Goal | Expression | Why it works |
| --- | --- | --- |
| Test bit `n` | `(x & (1 << n)) != 0` | AND keeps only that bit |
| Set bit `n` | `x \| (1 << n)` | OR with 1 always gives 1 |
| Clear bit `n` | `x & ~(1 << n)` | AND with 0 always gives 0 |
| Flip bit `n` | `x ^ (1 << n)` | XOR with 1 reverses the bit |

```cpp
#include <iostream>
#include <bitset>
using namespace std;

int main() {
    unsigned x = 0b1010;
    cout << bitset<4>(x | (1u << 0)) << endl;    // set bit 0
    cout << bitset<4>(x & ~(1u << 3)) << endl;   // clear bit 3
    cout << bitset<4>(x ^ (1u << 1)) << endl;    // flip bit 1
    cout << boolalpha << ((x & (1u << 3)) != 0) << endl;
    return 0;
}
```

```text
1011
0010
1000
true
```

`1u` is an unsigned 1. Unsigned numbers are the safer choice for bit work.

## Odd or even

The last bit is worth 1 and all the others are worth even amounts. So a number is odd exactly when its last bit is 1: `(n & 1) == 1`. `n % 2 != 0` says the same thing and reads better in everyday code.

## Is it a power of two?

A power of two has a single 1 bit. Subtracting 1 turns that bit off and every bit below it on, so the two numbers share nothing:

```text
  1000   (8)
& 0111   (7)
  ----
  0000
```

The test is `n > 0 && (n & (n - 1)) == 0`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 64, b = 60;
    cout << boolalpha;
    cout << (a > 0 && (a & (a - 1)) == 0) << endl;
    cout << (b > 0 && (b & (b - 1)) == 0) << endl;
    return 0;
}
```

```text
true
false
```

## XOR cancels pairs

Two facts make XOR special: `x ^ x` is `0`, and `x ^ 0` is `x`. If every value appears twice except one, XOR of everything leaves the single one:

```cpp
#include <iostream>
using namespace std;

int main() {
    int single = 4 ^ 7 ^ 4 ^ 9 ^ 7;    // the 4s cancel, the 7s cancel
    cout << single << endl;
    return 0;
}
```

```text
9
```

This is a well known interview question, solved with no extra memory.

## Going deeper: the library version

Since C++20, `<bit>` has named functions for unsigned numbers. They are clearer than the tricks:

```cpp
#include <iostream>
#include <bit>
using namespace std;

int main() {
    unsigned x = 0b10110;
    cout << popcount(x) << endl;                  // how many 1 bits
    cout << boolalpha << has_single_bit(64u) << endl;  // power of two?
    return 0;
}
```

```text
3
true
```

## From experience

Clever bit code needs a name. Put it in a small function such as `isPowerOfTwo` or use the library, so the next reader sees the purpose and not a puzzle.

## Common mistakes

- **Counting bits from 1.** The rightmost bit is bit 0.
- **Forgetting that 0 is not a power of two.** Without `n > 0`, the test says it is.
- **Writing `x & ~1 << n`.** Put the brackets in: `x & ~(1 << n)`.

## Check yourself

1. Start with `0b0001`. Which expression sets bit 2, and what is the result?
2. Is 48 a power of two? Show it with bits.
3. What is `5 ^ 5 ^ 3`?

## Answers

1. `x | (1 << 2)` gives `0b0101`, which is 5.
2. No. 48 is `110000` and 47 is `101111`. AND gives `100000`, which is not zero.
3. `5 ^ 5` is 0, and `0 ^ 3` is **3**.
