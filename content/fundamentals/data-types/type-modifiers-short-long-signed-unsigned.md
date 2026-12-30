---
title: Type modifiers (short, long, signed, unsigned)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Type modifiers** change the size of an integer type, or whether it can be negative. They let you match the type to the range of values you expect.

## Size modifiers

| Type | Guaranteed at least | Typical size | Typical range |
| --- | --- | --- | --- |
| `short` | 16 bits | 2 bytes | about ±32 thousand |
| `int` | 16 bits | 4 bytes | about ±2.1 billion |
| `long` | 32 bits | 4 or 8 bytes | depends on the system |
| `long long` | 64 bits | 8 bytes | about ±9.2 quintillion |

The standard promises only the middle column. `long` is 4 bytes on 64-bit Windows and 8 bytes on 64-bit Linux and macOS, which is why `long long` is the safer choice for large values.

## Sign modifiers

- **`signed`** holds negative and positive values. It is the default for integers.
- **`unsigned`** holds zero and positive values only, and can go about twice as high.

## In use

```cpp
#include <iostream>
using namespace std;

int main() {
    short temperature = -40;
    long long world = 8'000'000'000LL;   // LL: a long long literal
    unsigned int items = 0;

    cout << temperature << endl;
    cout << world << endl;
    cout << items - 1 << endl;           // wraps around
    return 0;
}
```

```text
-40
8000000000
4294967295
```

## The unsigned trap

Unsigned arithmetic **wraps around**: below zero it jumps to the largest value. The behaviour is defined, but it is rarely what you meant. The sizes returned by `.size()` and `.length()` are unsigned, so this is a real bug waiting to happen:

```cpp
string s = "";
for (size_t i = 0; i < s.length() - 1; i++) { }  // 0 - 1 is enormous
```

Comparing signed with unsigned is also surprising: `-1 < 1u` is **false**, because `-1` is converted to a huge unsigned number.

## When you need exact sizes

The header `<cstdint>` gives types with a fixed width: `int32_t`, `int64_t`, `uint8_t` and friends. Use them for file formats, network protocols and hardware, where the size must not vary.

## From experience

Use `int` by default and `long long` when values can pass about 2 billion. Do not choose `unsigned` just because a value "cannot be negative": it does not prevent a negative result, it hides it. Keep `unsigned` for bit manipulation and where a library requires it.

## Common mistakes

- **Storing a large value in too small a type.**
- **Subtracting unsigned values** and getting a huge number.
- **Mixing signed and unsigned** in one comparison. Turn on warnings to catch it.

## Check yourself

1. Which type would hold 8 billion safely?
2. What does `unsigned x = 3; x - 5` produce, in plain words?
3. When would `int32_t` be a better choice than `int`?

## Answers

1. `long long`, or `int64_t`.
2. A huge positive number. It cannot go below zero, so it wraps around to near the top of the range (4294967294 with a 32-bit `unsigned`).
3. When the size must be exactly the same everywhere, as in a file format or a network message.
