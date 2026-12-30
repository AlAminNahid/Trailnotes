---
title: Templates
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **template** is a pattern for code in which the **type** is left open. You write the logic once, and the compiler creates a version for each type you use. `vector<int>` and `vector<string>` come from one template.

## Think of a cookie cutter

One cutter shapes any dough: chocolate, ginger, vanilla. The shape is the template and the dough is the type.

## The problem

```cpp
int largest(int a, int b)          { return a > b ? a : b; }
double largest(double a, double b) { return a > b ? a : b; }
```

The two bodies are identical. A third type would mean a third copy, and a bug would have to be fixed in every one.

## A function template

```cpp
#include <iostream>
#include <string>
using namespace std;

template <typename T>
T largest(T a, T b) {
    return a > b ? a : b;
}

int main() {
    cout << largest(3, 9) << endl;                  // T is int
    cout << largest(2.5, 1.5) << endl;              // T is double
    cout << largest<string>("pear", "fig") << endl; // T stated by us
    return 0;
}
```

```text
9
2.5
pear
```

`T` is a placeholder for a type. Usually the compiler works it out from the arguments. You can also state it in angle brackets.

`largest(3, 2.5)` does not compile: `T` cannot be both `int` and `double`. Write `largest<double>(3, 2.5)`.

## A class template

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

template <typename T>
class Stack {
    vector<T> items;
public:
    void push(const T& item) { items.push_back(item); }
    bool empty() const { return items.empty(); }
    T pop() {                          // call only when not empty
        T top = items.back();
        items.pop_back();
        return top;
    }
};

int main() {
    Stack<string> pages;
    pages.push("home");
    pages.push("search");
    cout << pages.pop() << endl;
    cout << pages.pop() << endl;
    cout << boolalpha << pages.empty() << endl;
    return 0;
}
```

```text
search
home
true
```

The same class works for `Stack<int>` or `Stack<Student>` with no change.

## How it works

A template is not code yet, it is a recipe. When you use `largest<int>`, the compiler writes the `int` version, just as if you had typed it. This happens while building, so there is **no cost at run time**.

It also means the compiler must see the full body wherever the template is used. That is why templates are written in **header files**.

## Going deeper: concepts

`largest` needs a type that supports `>`. Give it one that does not, and the error can be long and confusing. C++20 **concepts** let you state the requirement:

```cpp
#include <iostream>
#include <concepts>
using namespace std;

template <typename T>
concept Number = integral<T> || floating_point<T>;

template <Number T>
T half(T value) {
    return value / 2;
}

int main() {
    cout << half(9.0) << " " << half(10) << endl;
    // half("text");      // clear error: the type is not a Number
    return 0;
}
```

```text
4.5 5
```

## From experience

You will **use** templates every day and **write** them now and then. Write the plain version for one type first. Turn it into a template only when a second type really appears.

## Common mistakes

- **Putting a template's body in a `.cpp` file.** Other files then fail to link.
- **Mixing types** in one call, such as `largest(3, 2.5)`.
- **Passing two quoted texts to `largest`.** Without `<string>`, `T` is a pointer, and addresses are compared.
- **Making everything a template** in case it is needed one day.

## Check yourself

1. What is `T` in `largest('a', 'z')`?
2. Write a function template that prints every element of a `vector<T>`.
3. Why do templates belong in header files?

## Answers

1. `char`.
2. One version:

   ```cpp
   template <typename T>
   void printAll(const vector<T>& items) {
       for (const T& item : items) cout << item << " ";
       cout << endl;
   }
   ```

3. The compiler needs the full body to create the version for each type, in every file that uses it.
