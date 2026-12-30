---
title: Binary and hexadecimal
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **number system** is a way of writing numbers. People use ten digits. Computers use two, because an electronic switch is easiest to build with two states: off and on. The number itself does not change, only the way it is written.

## Think of a car's distance counter

When a wheel passes 9, it returns to 0 and the wheel on its left moves up by one. Binary works the same way, except that each wheel has only `0` and `1`, so it rolls over much sooner.

## Place value

In decimal, each position is worth ten times the one to its right. In binary, it is worth **two** times.

| Position value | 8 | 4 | 2 | 1 |
| --- | --- | --- | --- | --- |
| Binary `1101` | 1 | 1 | 0 | 1 |

So `1101` is 8 + 4 + 0 + 1 = **13**.

One binary digit is a **bit**. Eight bits are a **byte**, which can hold 0 to 255.

## From decimal to binary

Divide by 2 again and again and write down the remainders. For 13:

| Step | Result | Remainder |
| --- | --- | --- |
| 13 / 2 | 6 | 1 |
| 6 / 2 | 3 | 0 |
| 3 / 2 | 1 | 1 |
| 1 / 2 | 0 | 1 |

Read the remainders **from the bottom up**: `1101`.

## Hexadecimal: binary made short

Long rows of bits are hard to read. **Hexadecimal** (base 16) uses sixteen digits: `0` to `9`, then `A` to `F` for 10 to 15. One hexadecimal digit stands for exactly **four** bits, so a byte is always two digits.

| Decimal | Binary | Hexadecimal |
| --- | --- | --- |
| 9 | 1001 | 9 |
| 10 | 1010 | A |
| 15 | 1111 | F |
| 255 | 1111 1111 | FF |

You have seen it in web colours: `#FF0000` is full red, no green, no blue.

## In C++

```cpp
#include <iostream>
#include <bitset>
using namespace std;

int main() {
    int a = 13;
    int b = 0b1101;      // binary literal
    int c = 0xD;         // hexadecimal literal
    cout << a << " " << b << " " << c << endl;

    cout << bitset<8>(a) << endl;       // show 8 bits
    cout << hex << 255 << dec << endl;  // show in base 16, then switch back
    return 0;
}
```

```text
13 13 13
00001101
ff
```

All three variables hold the **same value**. The base matters only when a number is written or displayed.

## Going deeper: negative numbers

Signed integers use **two's complement**. To get `-5`, take the bits of `5`, flip every one, and add 1:

```text
 5  = 0000 0101
flip  1111 1010
add 1 1111 1011  = -5
```

The leftmost bit is `1` for every negative number. The advantage is that the processor can use the same addition circuit for positive and negative values. It also explains the uneven range of a signed byte, -128 to 127: zero takes one of the non-negative places.

## From experience

You will rarely convert by hand at work. You will often **read** hexadecimal: memory addresses, colours, file contents and error codes are shown that way. Knowing the powers of two up to 1024 by heart is surprisingly useful.

## Common mistakes

- **Reading the remainders from the top down.**
- **Writing `010` and expecting ten.** A leading zero means base 8, so it is eight.
- **Thinking `0xFF` and `255` are different values.** They are two spellings of one number.
- **Forgetting that `hex` stays switched on.** Use `dec` to go back.

## Check yourself

1. What is binary `10110` in decimal?
2. Write 25 in binary.
3. Write binary `1010 1111` in hexadecimal.

## Answers

1. 16 + 4 + 2 = **22**.
2. `11001`, because 16 + 8 + 1 = 25.
3. `1010` is A and `1111` is F, so **AF**.
