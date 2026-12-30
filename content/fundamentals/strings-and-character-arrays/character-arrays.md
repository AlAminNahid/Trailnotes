---
title: Character arrays
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **character array** holding text is the original way to store strings, inherited from C. It is called a **C-style string**.

## The null terminator

The text ends with a special character, `'\0'`, with code 0. Functions read until they find it.

```text
char word[] = "cat";

index:   0     1     2     3
value: ['c'] ['a'] ['t'] ['\0']
```

So `"cat"` needs **4** places. Forgetting the extra one is a classic bug.

## Creating them

```cpp
char a[] = "cat";                  // size 4, terminator added
char b[10] = "cat";                // room to grow
char c[] = {'c', 'a', 't', '\0'};  // same as a
const char* d = "cat";             // points to a read-only literal
```

## The `<cstring>` tools

| Function | Does |
| --- | --- |
| `strlen(s)` | Length, without the terminator |
| `strcmp(a, b)` | 0 if equal, negative or positive otherwise |
| `strcpy(dest, src)` | Copy |
| `strcat(dest, src)` | Append |

```cpp
#include <iostream>
#include <cstring>
using namespace std;

int main() {
    char word[20] = "code";
    cout << strlen(word) << " " << sizeof(word) << endl;
    strcat(word, "r");
    cout << word << endl;
    cout << (strcmp(word, "coder") == 0) << endl;
    return 0;
}
```

```text
4 20
coder
1
```

## What you cannot do

`a = b` does not copy, and `a == b` compares addresses, not text. Use the functions above.

## The danger: buffer overflow

`strcpy` and `strcat` do not check the destination size. Writing past the end overwrites other memory. This **buffer overflow** is one of the oldest and most exploited security flaws in software. For input, limit the length:

```cpp
char name[20];
cin.getline(name, sizeof(name));   // reads at most 19 characters
```

## Why learn this?

C libraries, operating system interfaces and much existing code use C strings, and they show what `std::string` does for you. In your own C++ programs, prefer `std::string`.

## Common mistakes

- **No room for `'\0'`.**
- **Comparing with `==`.**
- **Copying into an array that is too small.**

## Check yourself

1. What are `strlen` and the minimum array size for `"hello"`?
2. Write your own version of `strlen` with a loop.
3. Why is `strcpy` risky?

## Answers

1. `strlen` gives 5, and the array needs at least 6 places, one of them for `'\0'`.
2. Count until the terminator:

   ```cpp
   int myLength(const char* s) {
       int n = 0;
       while (s[n] != '\0') n++;
       return n;
   }
   ```

3. It does not know the size of the destination, so text that is too long overwrites other memory.
