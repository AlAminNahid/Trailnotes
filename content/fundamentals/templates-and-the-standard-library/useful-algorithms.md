---
title: Useful algorithms
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The standard library contains more than a hundred ready-made **algorithms** for sorting, searching, counting and more. They are fast, thoroughly tested, and understood by every C++ programmer. This note shows how to **use** them. How they work inside belongs to the Data Structures and Algorithms roadmap.

## Think of kitchen tools

You could crush garlic with a stone. A garlic press is quicker, and everyone knows what it is for.

## Ranges: begin and end

Most algorithms take two iterators: where to start, and **one past** where to stop.

```text
[ 10 | 20 | 30 ]
  ^              ^
begin           end
```

`v.begin(), v.end()` means "the whole vector".

## The ones you will use every week

```cpp
#include <iostream>
#include <algorithm>
#include <numeric>
#include <vector>
using namespace std;

int main() {
    vector<int> v = {40, 10, 30, 10, 20};

    sort(v.begin(), v.end());
    for (int n : v) cout << n << " ";
    cout << endl;

    cout << count(v.begin(), v.end(), 10) << endl;
    cout << accumulate(v.begin(), v.end(), 0) << endl;
    cout << *max_element(v.begin(), v.end()) << endl;

    auto it = find(v.begin(), v.end(), 30);
    if (it != v.end()) {
        cout << "30 is at index " << it - v.begin() << endl;
    }
    return 0;
}
```

```text
10 10 20 30 40
2
110
40
30 is at index 3
```

| Goal | Algorithm | Header |
| --- | --- | --- |
| Sort | `sort` | `<algorithm>` |
| Find a value, or by a rule | `find`, `find_if` | `<algorithm>` |
| Count | `count`, `count_if` | `<algorithm>` |
| Smallest, largest | `min_element`, `max_element` | `<algorithm>` |
| Is it true for all, any or none? | `all_of`, `any_of`, `none_of` | `<algorithm>` |
| Reverse | `reverse` | `<algorithm>` |
| Add up | `accumulate` | `<numeric>` |
| Search sorted data quickly | `binary_search` | `<algorithm>` |

Two things to notice. `max_element` returns an **iterator**, so `*` is needed to get the value. And `find` returns `end()` when nothing is found, so always check.

## Adding your own rule

The versions ending in `_if` take a lambda:

```cpp
#include <iostream>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {55, 90, 38, 72};
    cout << count_if(marks.begin(), marks.end(),
                     [](int m) { return m >= 60; }) << endl;
    cout << boolalpha
         << all_of(marks.begin(), marks.end(), [](int m) { return m >= 40; })
         << endl;
    return 0;
}
```

```text
2
false
```

## Going deeper: the C++20 ranges version

C++20 lets you pass the container itself, and sort by a member without a lambda:

```cpp
#include <iostream>
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

struct Item { string name; int price; };

int main() {
    vector<Item> items = {{"book", 12}, {"pen", 2}, {"bag", 30}};
    ranges::sort(items, {}, &Item::price);
    for (const Item& i : items) cout << i.name << " ";
    cout << endl;
    return 0;
}
```

```text
pen book bag
```

It is shorter, and you cannot mix up the `begin` of one container with the `end` of another. Prefer it where your compiler supports it.

## From experience

- **Before writing a loop, ask whether it has a name.** "Find the first", "count those that" and "are all of them" already exist.
- **A plain loop is still fine** when it reads more clearly. The goal is clarity, not showing off.

## Common mistakes

- **A decimal sum with `accumulate(..., 0)`.** The `0` is an `int`, so fractions are lost. Write `0.0`.
- **`*max_element` on an empty vector.** There is nothing to read, and the behaviour is undefined.
- **Using `binary_search` on unsorted data.** The answer is meaningless.
- **Using the result of `find` without comparing it with `end()`.**

## Check yourself

1. Sort a vector from largest to smallest.
2. Add up a `vector<double>` correctly.
3. Find the first negative number in a vector, or report that there is none.

## Answers

1. `sort(v.begin(), v.end(), greater<int>());`, or use a lambda with `a > b`.
2. `double sum = accumulate(v.begin(), v.end(), 0.0);`
3. Use `find_if` and check the result:

   ```cpp
   vector<int> v = {4, 7, -2, 9};
   auto it = find_if(v.begin(), v.end(), [](int n) { return n < 0; });
   if (it != v.end()) cout << *it << endl;
   else cout << "None" << endl;
   ```
