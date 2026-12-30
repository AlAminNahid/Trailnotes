---
title: Lambdas
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **lambda** is a small function without a name, written exactly where it is needed. Lambdas are mostly used to tell another function **how** to do something: how to sort, what to count, what to look for.

## Think of a sticky note

A named function is a printed manual on a shelf. A lambda is a sticky note: "sort these by price". It is short, used here, and does not need a title.

## The shape

```cpp
[capture](parameters) { body }
```

```cpp
#include <iostream>
using namespace std;

int main() {
    auto square = [](int n) { return n * n; };
    cout << square(5) << endl;
    return 0;
}
```

```text
25
```

It is an ordinary function in every way that matters. The compiler works out the return type.

## Where it becomes useful

`sort` normally puts smaller things first. A lambda can give it a different rule:

```cpp
#include <iostream>
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

struct Student { string name; int mark; };

int main() {
    vector<Student> students = {{"Ada", 91}, {"Bob", 55}, {"Eve", 78}};

    sort(students.begin(), students.end(),
         [](const Student& a, const Student& b) { return a.mark > b.mark; });

    for (const Student& s : students) cout << s.name << " ";
    cout << endl;
    return 0;
}
```

```text
Ada Eve Bob
```

The lambda answers one question: "should `a` come before `b`?"

## Captures: using variables from outside

The body cannot see the local variables around it unless you list them in the square brackets:

```cpp
#include <iostream>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {35, 80, 42, 90};
    int passMark = 40;
    int checked = 0;

    auto passed = count_if(marks.begin(), marks.end(),
        [passMark, &checked](int m) {
            checked++;              // by reference: changes the original
            return m >= passMark;   // by value: a copy
        });

    cout << passed << " of " << checked << endl;
    return 0;
}
```

```text
3 of 4
```

| Capture | Meaning |
| --- | --- |
| `[]` | Nothing |
| `[x]` | A copy of `x`, taken when the lambda is created |
| `[&x]` | The original `x` |
| `[=]` | Copies of everything used |
| `[&]` | References to everything used |

Prefer to name what you capture. The reader then sees what the lambda depends on.

## Storing a lambda

`auto` is enough for a local one. To keep several with the same shape, use `function` from `<functional>`:

```cpp
#include <iostream>
#include <functional>
#include <map>
using namespace std;

int main() {
    map<char, function<double(double, double)>> operations = {
        {'+', [](double a, double b) { return a + b; }},
        {'*', [](double a, double b) { return a * b; }},
    };
    cout << operations['+'](3, 4) << " " << operations['*'](3, 4) << endl;
    return 0;
}
```

```text
7 12
```

`function<double(double, double)>` means "anything callable that takes two doubles and returns one".

## Going deeper: the danger of references

A lambda that captures by reference must not outlive the variable:

```cpp
auto makeCounter() {
    int count = 0;
    return [&count] { return ++count; };   // bug: count is destroyed on return
}
```

If a lambda is **stored or returned**, capture by value. If it is **used at once**, as in `sort`, references are safe.

## From experience

If a lambda grows beyond a few lines, or you need it twice, give it a name as an ordinary function. The strength of a lambda is that it can be read in one glance.

## Common mistakes

- **Forgetting the capture**, so that a variable "is not captured".
- **Capturing by reference and running the lambda later.**
- **Using `<=` in a sort rule.** Equal items must give `false`. Use `<` or `>`.

## Check yourself

1. Write a lambda that tells whether a number is even.
2. What does this print? `int x = 1; auto f = [x] { return x; }; x = 5; cout << f();`
3. Sort a `vector<string>` by length, shortest first.

## Answers

1. `auto isEven = [](int n) { return n % 2 == 0; };`
2. `1`. The copy was taken when the lambda was created.
3. One statement:

   ```cpp
   vector<string> words = {"banana", "fig", "pear"};
   sort(words.begin(), words.end(),
        [](const string& a, const string& b) { return a.size() < b.size(); });
   ```
