---
title: Character fundamentals
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Text is built from characters, and characters are stored as numbers. Once you are comfortable with that, most text problems become arithmetic and counting.

## The three ranges

Digits `'0'` to `'9'`, capitals `'A'` to `'Z'` and small letters `'a'` to `'z'` are each continuous in ASCII. That allows:

| Goal | Expression |
| --- | --- |
| Digit to number | `c - '0'` |
| Letter's place in the alphabet | `c - 'a'` (0 to 25) |
| Small to capital | `c - 'a' + 'A'` |
| Next letter | `c + 1` |

## The library tools

`<cctype>` answers common questions clearly:

| Function | Purpose |
| --- | --- |
| `isalpha` | Is it a letter? |
| `isdigit` | Is it a digit? |
| `isalnum` | Letter or digit? |
| `isspace` | Space, tab or newline? |
| `isupper`, `islower` | Which case? |
| `toupper`, `tolower` | Change case |

```cpp
#include <iostream>
#include <cctype>
using namespace std;

int main() {
    char c = 'g';
    cout << (isalpha(c) != 0) << endl;
    cout << static_cast<char>(toupper(c)) << endl;
    cout << c - 'a' << endl;
    return 0;
}
```

```text
1
G
6
```

`toupper` returns an `int`, so convert it back to print a letter. The `is...` functions return "non-zero" for yes, not necessarily 1.

## Counting letters: a key technique

Use the letter's position as an array index:

```cpp
#include <iostream>
using namespace std;

int main() {
    const char* word = "banana";
    int count[26] = {};
    for (int i = 0; word[i] != '\0'; i++) {
        count[word[i] - 'a']++;
    }
    cout << count['a' - 'a'] << " " << count['n' - 'a'] << endl;
    return 0;
}
```

```text
3 2
```

This **frequency array** solves anagrams, duplicates and "most common letter" in a single pass. It assumes small letters only, so check or convert the input first.

## Reading characters

`cin >> c` skips spaces. `cin.get(c)` reads every character, including spaces and newlines.

## Beyond ASCII

A Bangla or Chinese character takes several bytes in UTF-8, so these tricks apply to basic English text only. Passing a byte above 127 to `isalpha` is unsafe unless converted to `unsigned char`.

## Common mistakes

- **Using `"a"` where `'a'` is needed.**
- **Indexing the frequency array with a capital or a space.**
- **Printing `toupper(c)` directly** and seeing a number.

## Check yourself

1. Count the vowels in a word.
2. Swap the case of every letter.
3. Shift each small letter by 3, wrapping from `z` to `a`.

## Answers

1. Convert to a small letter first, so that both cases count:

   ```cpp
   string word = "Education";
   int vowels = 0;
   for (unsigned char ch : word) {
       char c = static_cast<char>(tolower(ch));
       if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') vowels++;
   }
   cout << vowels << endl;   // 5
   ```

2. For an `unsigned char ch`: `char swapped = static_cast<char>(isupper(ch) ? tolower(ch) : toupper(ch));`. Characters that are not letters stay the same.
3. `static_cast<char>((c - 'a' + 3) % 26 + 'a')`. The `% 26` takes care of the wrapping.
