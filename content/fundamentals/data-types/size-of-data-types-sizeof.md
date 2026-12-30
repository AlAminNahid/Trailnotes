---
title: Size of data types (sizeof)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

`sizeof` is an operator that tells you how many **bytes** a type or an object occupies. It is answered by the compiler, so it costs nothing while the program runs.

## Bits and bytes

A **bit** is a single 0 or 1. A **byte** is a group of bits, 8 on all common machines. With `n` bits there are 2ⁿ possible patterns:

| Bytes | Bits | Patterns |
| --- | --- | --- |
| 1 | 8 | 256 |
| 2 | 16 | 65,536 |
| 4 | 32 | about 4.3 billion |
| 8 | 64 | about 18 quintillion |

Size decides range: more bytes, more possible values.

## Asking your machine

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "char "      << sizeof(char)      << endl;
    cout << "bool "      << sizeof(bool)      << endl;
    cout << "short "     << sizeof(short)     << endl;
    cout << "int "       << sizeof(int)       << endl;
    cout << "long long " << sizeof(long long) << endl;
    cout << "float "     << sizeof(float)     << endl;
    cout << "double "    << sizeof(double)    << endl;
    return 0;
}
```

On a typical computer:

```text
char 1
bool 1
short 2
int 4
long long 8
float 4
double 8
```

Only `sizeof(char) == 1` is fixed by the language. The others can differ. To find the limits of a type, use `<limits>`:

```cpp
cout << numeric_limits<int>::max();   // 2147483647
```

## Counting array elements

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks[5] = {70, 80, 90, 60, 50};
    cout << sizeof(marks) << endl;                     // whole array
    cout << sizeof(marks) / sizeof(marks[0]) << endl;  // element count
    return 0;
}
```

```text
20
5
```

This works only where the array itself is visible. Inside a function that receives the array, you get the size of a **pointer** instead. In modern code, `std::size(marks)` is safer.

## Going deeper: padding

The size of a structure can be larger than the sum of its parts. The compiler adds unused **padding** so that each member sits at an address the processor can read efficiently:

```cpp
struct A { char c; int n; char d; };   // often 12 bytes, not 6
struct B { int n; char c; char d; };   // often 8 bytes
```

Ordering members from large to small saves memory when you have millions of them.

## Common mistakes

- **Assuming sizes are the same everywhere.**
- **Using `sizeof` to get a string's length.** It measures the string object. Use `.length()`.
- **Using `sizeof` on an array parameter.**

## Check yourself

1. How much memory do 1,000,000 `double` values need?
2. Why does `sizeof(text)` not tell you the number of characters?
3. Why might two structs with the same members have different sizes?

## Answers

1. 8,000,000 bytes, about 8 megabytes, with the usual 8-byte `double`.
2. It measures the string **object**, which has a fixed size. The characters may be stored elsewhere. Use `text.length()`.
3. A different member order can need a different amount of padding.
