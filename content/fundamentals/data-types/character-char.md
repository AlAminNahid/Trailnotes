---
title: Character (char)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A `char` holds a single character: a letter, a digit, a symbol or a control code such as "new line". It is **1 byte** in size.

```cpp
char grade = 'A';
```

Single quotes make a character. Double quotes make text. `'A'` and `"A"` are different things.

## Characters are numbers

A computer stores only numbers, so each character has a code. The standard table for the basic English characters is **ASCII**.

| Characters | Codes |
| --- | --- |
| `'0'` to `'9'` | 48 to 57 |
| `'A'` to `'Z'` | 65 to 90 |
| `'a'` to `'z'` | 97 to 122 |
| space | 32 |

You do not need to memorise the numbers. You need to know the three ranges are **continuous**, which makes character arithmetic work.

## Arithmetic with characters

```cpp
#include <iostream>
using namespace std;

int main() {
    char letter = 'A';
    cout << letter << endl;
    cout << letter + 1 << endl;                      // promoted to int
    cout << static_cast<char>(letter + 1) << endl;   // back to a character

    char digit = '7';
    int value = digit - '0';                         // '7' to the number 7
    cout << value * 2 << endl;

    char upper = static_cast<char>('g' - 'a' + 'A'); // lower to upper case
    cout << upper << endl;
    return 0;
}
```

```text
A
66
B
14
G
```

`digit - '0'` is a technique you will use constantly. The character `'7'` has code 55, `'0'` has 48, and the difference is 7.

## Escape sequences

| Code | Meaning |
| --- | --- |
| `'\n'` | New line |
| `'\t'` | Tab |
| `'\''` | Single quote |
| `'\\'` | Backslash |
| `'\0'` | Null character, which marks the end of a C-style string |

## Going deeper: beyond English

One byte gives only 256 patterns, far too few for the world's writing systems. Modern text uses **Unicode**, usually encoded as **UTF-8**, where one visible character may take several bytes. A Bangla letter or an emoji does **not** fit in one `char`. Keep that in mind whenever real users' names are involved.

Whether plain `char` is signed or unsigned depends on the platform. If you need small numbers, say `signed char` or `unsigned char`.

## From experience

Use the library rather than memorising ranges: `<cctype>` offers `isdigit`, `isalpha`, `toupper` and others. They state your intention clearly.

## Common mistakes

- **`char c = "A";`** which mixes a character with text.
- **Treating `'5'` as the number 5.**
- **Assuming one `char` is one visible character** in any language.

## Check yourself

1. What does `'C' + 2` print, and how would you print `E` instead?
2. Convert the character `'9'` to the number 9.
3. Why can the text of a Bangla word be longer in bytes than it looks?

## Answers

1. It prints `69`, because the result is an `int`. To see the letter, use `static_cast<char>('C' + 2)`.
2. `'9' - '0'` gives 9.
3. In UTF-8, each Bangla letter takes three bytes, so the byte count is larger than the number of letters.
