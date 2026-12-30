---
title: String manipulation
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Real programs constantly search, cut and rebuild text: cleaning user input, reading a file line, formatting a message.

## The main tools

| Operation | Call | Result |
| --- | --- | --- |
| Find | `s.find("ab")` | Position, or `string::npos` |
| Cut a piece | `s.substr(pos, len)` | A new string |
| Insert | `s.insert(pos, text)` | Changes `s` |
| Remove | `s.erase(pos, len)` | Changes `s` |
| Replace | `s.replace(pos, len, text)` | Changes `s` |

The second argument of `substr` is a **length**, not an end position.

## In action

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string email = "ada@example.com";
    size_t at = email.find('@');

    if (at != string::npos) {
        cout << email.substr(0, at) << endl;    // user
        cout << email.substr(at + 1) << endl;   // domain
    }

    string s = "I like tea";
    s.replace(s.find("tea"), 3, "coffee");
    s.insert(0, "Yes, ");
    cout << s << endl;
    s.erase(0, 5);
    cout << s << endl;
    return 0;
}
```

```text
ada
example.com
Yes, I like coffee
I like coffee
```

**Always check for `npos`** before using a position. Passing it on causes errors or nonsense.

## Splitting into words

```cpp
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    string line = "learn  one step at a time";
    istringstream stream(line);
    string word;
    int count = 0;
    while (stream >> word) count++;
    cout << count << endl;
    return 0;
}
```

```text
6
```

The stream ignores repeated spaces for you.

## Sorting and reversing

With `<algorithm>`: `sort(s.begin(), s.end());` and `reverse(s.begin(), s.end());`. Two words are anagrams if their sorted forms are equal.

## From experience

Building text piece by piece with `+=` is efficient. Repeated `insert` or `erase` at the **front** of a long string is slow, because everything after it must move. And never trust text from users: check lengths and contents before using it.

## Common mistakes

- **Not checking `npos`.**
- **Treating the second argument of `substr` as an end index.**
- **Erasing while looping forward** and skipping characters.

## Check yourself

1. Extract the file extension from `"photo.jpg"`.
2. Replace every space with `-`.
3. Test whether two words are anagrams.

## Answers

1. Search for the **last** dot, because a name may contain several:

   ```cpp
   string file = "photo.jpg";
   size_t dot = file.rfind('.');
   if (dot != string::npos) cout << file.substr(dot + 1) << endl;
   ```

2. `for (char& c : s) if (c == ' ') c = '-';`
3. Sort copies and compare them:

   ```cpp
   bool areAnagrams(string a, string b) {
       sort(a.begin(), a.end());
       sort(b.begin(), b.end());
       return a == b;
   }
   ```
