---
title: String
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **string** is a sequence of characters: a name, a message, a whole file. In C++ use `std::string`, from the `<string>` header. It is not a built-in type but a **class** in the standard library, which manages its own memory and grows as needed.

## The essentials

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string first = "Ada";
    string last = "Lovelace";
    string full = first + " " + last;        // concatenation

    cout << full << endl;
    cout << full.length() << endl;           // number of chars
    cout << full[0] << full.back() << endl;  // first and last
    full[0] = 'a';                           // strings can be changed
    cout << full << endl;
    return 0;
}
```

```text
Ada Lovelace
12
Ae
ada Lovelace
```

## Positions start at zero

| Character | A | d | a |
| --- | --- | --- | --- |
| Index | 0 | 1 | 2 |

The last index is `length() - 1`. Reading `s[s.length() + 5]` is undefined behaviour. `s.at(i)` does the same job as `s[i]` but checks the position and throws an error if it is wrong.

## Reading text

```cpp
string word, line;
cin >> word;            // stops at the first space
getline(cin, line);     // reads the whole line
```

If you use `getline` after `cin >>`, the newline left behind is read as an empty line. Write `getline(cin >> ws, line)` to skip it.

## A classic trap

```cpp
string a = "Age: " + to_string(5);    // correct: "Age: 5"
// "Age: " + 5                        // wrong: moves a pointer, not text
// "Hello" + "World"                  // error: two raw literals cannot be added
```

A quoted literal is a plain character array, not a `std::string`. Joining works when at least one side is a `string`.

## Going deeper

`==`, `<` and `>` compare the **contents**, in dictionary order by character code, so `"Zoo" < "apple"` is true: capital letters have smaller codes. Also, `length()` counts **bytes**, so text in Bangla or with emoji reports more than the number of visible characters.

## From experience

Pass strings you only read as `const string&` to avoid copying them. And build large text with `+=`, not with repeated `s = s + piece`, which creates a new string every time.

## Common mistakes

- **Single quotes for text.** `'Hello'` is wrong.
- **Going past the last index.**
- **Adding a number to text** without `to_string`.

## Check yourself

1. For `string w = "code";`, what are `w.length()` and `w[3]`?
2. Read a full name with spaces and print how long it is.
3. Why does `"Age: " + 5` not do what it looks like?

## Answers

1. `4` and `'e'`.
2. Use `getline`, because `cin >>` stops at the first space:

   ```cpp
   string name;
   getline(cin, name);
   cout << name.length() << endl;
   ```

3. `"Age: "` is a plain character array. Adding 5 moves a pointer five places along it. Convert first: `"Age: " + to_string(5)`.
