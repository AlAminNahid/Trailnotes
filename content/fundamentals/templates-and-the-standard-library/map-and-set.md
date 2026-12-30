---
title: map and set
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A `vector` finds things by position. Often you want to find them by **name**, by id or by word. A **`map`** stores pairs of a **key** and a **value**. A **`set`** stores unique values and answers one question quickly: is this in there?

## Think of a phone book

You do not ask for "entry number 512". You look up a name (the key) and get a number (the value). A guest list at a door is a set: a name is on it or it is not, and writing it twice changes nothing.

## map

```cpp
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> ages;
    ages["Sara"] = 21;              // add
    ages["Ada"] = 20;
    ages["Sara"] = 22;              // replace: a key appears only once

    cout << ages["Ada"] << endl;
    cout << ages.size() << endl;

    for (const auto& [name, age] : ages) {
        cout << name << " " << age << endl;
    }
    return 0;
}
```

```text
20
2
Ada 20
Sara 22
```

A `map` keeps its keys **sorted**, so the loop goes in alphabetical order, whatever order you added them in.

## Checking whether a key exists

There is a famous trap here. `ages["Bob"]` does not just look: if the key is missing, it **creates** it with the value 0. To check without changing anything:

```cpp
#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> stock = {{"pen", 5}, {"book", 2}};

    cout << boolalpha << stock.contains("ruler") << endl;   // C++20

    auto it = stock.find("book");       // look up once
    if (it != stock.end()) {
        cout << it->first << ": " << it->second << endl;
    }

    stock.erase("pen");
    cout << stock.size() << endl;
    return 0;
}
```

```text
false
book: 2
1
```

`find` returns an **iterator**, something like a pointer to the entry. `end()` means "not found". `first` is the key and `second` is the value.

## Counting: the classic use

Here, creating a missing key with 0 is exactly what we want:

```cpp
#include <iostream>
#include <map>
#include <sstream>
#include <string>
using namespace std;

int main() {
    istringstream text("the cat and the dog and the bird");
    map<string, int> count;
    string word;
    while (text >> word) {
        count[word]++;
    }
    cout << count["the"] << " " << count["and"] << " " << count["cat"] << endl;
    return 0;
}
```

```text
3 2 1
```

## set

```cpp
#include <iostream>
#include <set>
using namespace std;

int main() {
    set<int> seen = {5, 1, 5, 3, 1};    // duplicates disappear
    for (int n : seen) cout << n << " ";
    cout << endl;
    cout << boolalpha << seen.contains(3) << endl;
    return 0;
}
```

```text
1 3 5 
true
```

## Going deeper: ordered or unordered

| | `map`, `set` | `unordered_map`, `unordered_set` |
| --- | --- | --- |
| Order | Sorted by key | None |
| Speed of a lookup | Fast: about 20 steps for a million keys | Usually faster still: about constant |
| Built with | A balanced tree | A hash table |

Use the ordered version when order matters or the data is small. Use the unordered one for large collections where only lookup counts. How trees and hash tables work belongs to the Data Structures and Algorithms roadmap.

## From experience

When you catch yourself writing a loop inside a loop just to **find** something, a map or a set usually removes the inner loop. It is one of the most common improvements in real code.

## Common mistakes

- **Using `[]` to check for a key.** It adds the key.
- **Expecting a sorted result from `unordered_map`.**
- **Using `[]` on a `const map`.** It does not compile. Use `at` or `find`.
- **Expecting `at` to add a key.** It throws `out_of_range` if the key is missing.

## Check yourself

1. Which container fits "has this email address already registered?"
2. After `map<string, int> m; cout << m["x"];`, what is `m.size()`?
3. Count how often each letter appears in a word.

## Answers

1. A `set<string>` or `unordered_set<string>`. You only need to know whether it is there.
2. It is 1. Reading `m["x"]` created the key with the value 0.
3. Use the letter as the key:

   ```cpp
   map<char, int> letterCount(const string& word) {
       map<char, int> count;
       for (char c : word) count[c]++;
       return count;
   }
   ```
