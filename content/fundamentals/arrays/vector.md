---
title: "Vectors (std::vector)"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **`std::vector`** is an array that can grow and shrink while the program runs. It knows its own size and manages its own memory. In modern C++ it is the **default choice** whenever you need a list of things.

## Think of a train

A plain array is a bus: the number of seats is fixed when it is built. A vector is a train: when more passengers arrive, you add a carriage.

## The essentials

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {70, 85};
    marks.push_back(90);               // add at the end
    marks.push_back(60);
    marks.pop_back();                  // remove the last

    cout << marks.size() << endl;
    cout << marks[0] << " " << marks.back() << endl;

    for (int m : marks) cout << m << " ";
    cout << endl;
    return 0;
}
```

```text
3
70 90
70 85 90 
```

The type in angle brackets says what it holds: `vector<double>`, `vector<string>` and so on.

| Call | What it does |
| --- | --- |
| `v.size()` | Number of elements |
| `v.empty()` | Is it empty? |
| `v.push_back(x)` | Add `x` at the end |
| `v.pop_back()` | Remove the last (it must not be empty) |
| `v.front()`, `v.back()` | First and last element |
| `v[i]` | Element `i`, with no check |
| `v.at(i)` | Element `i`, with a check |
| `v.clear()` | Remove everything |

## Creating one

```cpp
vector<int> a;               // empty
vector<int> b(5);            // five zeros
vector<int> c(5, 7);         // five sevens
vector<int> d = {5, 7};      // two elements: 5 and 7
vector<int> e = d;           // a full, independent copy
```

Look closely at `c` and `d`. Round brackets give a **count**. Curly braces give the **contents**.

## Reading an unknown number of values

This is where vectors shine. You do not need to know the count in advance:

```cpp
vector<int> numbers;
int n;
while (cin >> n) {
    numbers.push_back(n);
}
```

## Vectors and functions

```cpp
#include <iostream>
#include <vector>
using namespace std;

double average(const vector<int>& v) {     // read only, no copy
    if (v.empty()) return 0;
    double sum = 0;
    for (int x : v) sum += x;
    return sum / v.size();
}

void addBonus(vector<int>& v, int bonus) { // changes the original
    for (int& x : v) x += bonus;
}

int main() {
    vector<int> marks = {70, 80, 90};
    addBonus(marks, 5);
    cout << average(marks) << endl;
    return 0;
}
```

```text
85
```

A vector carries its size with it, so there is no second parameter as with plain arrays.

## Going deeper: size and capacity

Elements sit side by side in memory, as in an array, so `v[i]` is just as fast. When the space is full, the vector gets a larger block, moves everything there and releases the old one. It grows by a multiple each time, so `push_back` is fast **on average**. If you know the final count, `v.reserve(1000)` prepares the space once.

There is a consequence: after a vector grows, old pointers, references and iterators to its elements may be **invalid**. Never keep a reference to `v[0]` across a `push_back`.

## Inserting and erasing

`v.insert(v.begin() + 1, x)` and `v.erase(v.begin() + 1)` work in the middle, but every later element must shift, so they are slow on long vectors. To remove every element that has a certain value, C++20 offers `erase(v, value)`.

## From experience

Start with `vector`. Change to another container only when you have a reason, such as fast lookup by name. Even where theory suggests a linked list, a vector often wins in practice, because processors read neighbouring memory very quickly.

## Common mistakes

- **Writing `v[v.size()]`.** The last index is `size() - 1`.
- **Using `v[i]` to add an element.** It does not grow the vector. Use `push_back`.
- **Calling `back()` or `pop_back()` on an empty vector.** It is undefined behaviour.
- **Adding or erasing inside a range `for`** over the same vector.

## Check yourself

1. What is the difference between `vector<int> a(3, 9);` and `vector<int> b{3, 9};`?
2. Write a function that returns a new vector with only the even numbers.
3. Why should you pass a vector as `const vector<int>&` when you only read it?

## Answers

1. `a` holds three nines. `b` holds two numbers, 3 and 9.
2. Build the result with `push_back`:

   ```cpp
   vector<int> evens(const vector<int>& v) {
       vector<int> result;
       for (int x : v) {
           if (x % 2 == 0) result.push_back(x);
       }
       return result;
   }
   ```

3. The `&` avoids copying every element, and `const` promises that the function will not change them.
