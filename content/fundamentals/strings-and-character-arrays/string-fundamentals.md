---
title: String fundamentals
reviewed: 2026-12-30
reviewEveryMonths: 12
---

`std::string` is the standard C++ type for text. It stores characters in memory that it manages itself, so it can grow, be copied and be compared like any other value.

## The basics

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "hello";
    cout << s.size() << endl;          // same as length()
    cout << s[0] << s.back() << endl;
    s += " world";
    cout << s << endl;
    cout << boolalpha << s.empty() << endl;
    cout << (s == "hello world") << endl;
    return 0;
}
```

```text
5
ho
hello world
false
true
```

## Looping over a string

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string s = "abc";
    for (char& c : s) {       // & lets us change each character
        c = c - 'a' + 'A';
    }
    cout << s << endl;
    return 0;
}
```

```text
ABC
```

## Reading input

```cpp
cin >> word;          // one word
getline(cin, line);   // a full line
```

## Text is not numbers

`"10" + "20"` as strings gives `"1020"`. Convert first with `stoi` or `stod`, and go back with `to_string`.

## Passing to functions

`const string&` reads without copying. Use `string&` only when the function should change it.

## Versus character arrays

| | `std::string` | `char[]` |
| --- | --- | --- |
| Grows automatically | Yes | No |
| Compare with `==` | Works | Compares addresses |
| Copy with `=` | Works | Not allowed |
| Overflow risk | Much lower | High |

`s.c_str()` gives a C-style view when an older function needs one. It is only valid while the string is unchanged and alive.

## Going deeper

`size()` returns an unsigned type and counts bytes, not visible characters. So `s.size() - 1` on an empty string is enormous, and non-English text reports more than you would count. Check `empty()` first.

## Common mistakes

- **Indexing past the end.** `at()` checks, `[]` does not.
- **Using `'...'` for a string.**
- **Mixing `>>` and `getline`** without discarding the leftover newline.

## Check yourself

1. Count the spaces in a line.
2. Reverse a string.
3. Check whether a word is a palindrome.

## Answers

1. Check each character:

   ```cpp
   string line = "one two three";
   int spaces = 0;
   for (char c : line) {
       if (c == ' ') spaces++;
   }
   cout << spaces << endl;   // 2
   ```

2. `string reversed(s.rbegin(), s.rend());`, or `reverse(s.begin(), s.end());` from `<algorithm>`.
3. Compare from both ends:

   ```cpp
   bool isPalindrome(const string& s) {
       int left = 0, right = static_cast<int>(s.size()) - 1;
       while (left < right) {
           if (s[left] != s[right]) return false;
           left++;
           right--;
       }
       return true;
   }
   ```
