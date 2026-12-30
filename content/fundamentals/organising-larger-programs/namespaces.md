---
title: Namespaces
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **namespace** is a named area that holds functions, types and constants. It lets two parts of a program use the same name without a clash. You have used one from the start: `std`, home of the standard library.

## Think of surnames

A class may have two people called Sara. "Sara Khan" and "Sara Ali" are clear. The namespace is the surname.

## The clash

If your code has a function `print` and a library you add also has one, the compiler cannot tell them apart. Namespaces solve this:

```cpp
#include <iostream>

namespace invoice {
    void print() { std::cout << "Printing an invoice" << std::endl; }
}

namespace report {
    void print() { std::cout << "Printing a report" << std::endl; }
}

int main() {
    invoice::print();
    report::print();
    return 0;
}
```

```text
Printing an invoice
Printing a report
```

`::` is the **scope resolution operator**. Read `invoice::print` as "the `print` that belongs to `invoice`".

## Three ways to use a name

```cpp
#include <iostream>
#include <string>

int main() {
    std::string a = "full name";       // 1. always clear

    using std::cout;                   // 2. bring in one name
    cout << a << "\n";

    using namespace std;               // 3. bring in everything
    string b = "everything";
    cout << b << endl;
    return 0;
}
```

```text
full name
everything
```

| Style | Where it is fine |
| --- | --- |
| `std::string` | Everywhere. It is the professional default |
| `using std::cout;` | Inside a function or a `.cpp` file |
| `using namespace std;` | Small practice programs. **Never in a header** |

This roadmap uses the third style to keep the examples short. In real projects, get used to the first.

## Why `using namespace std` can bite

The standard library has thousands of names, including very ordinary ones such as `count`, `distance` and `max`. A global variable of your own called `count` can suddenly become ambiguous. It may even start to fail years later, when a new C++ version adds a name.

## Namespaces across files

The same namespace can be opened again in several files. Use it in both the header and the `.cpp`:

```cpp
// shop.h
#pragma once
namespace shop {
    double withTax(double price);
}
```

```cpp
// shop.cpp
#include "shop.h"
namespace shop {
    double withTax(double price) { return price * 1.15; }
}
```

## Going deeper

**Nested namespaces** group further, and C++17 has a short form:

```cpp
namespace company::billing {
    double total();
}
```

**An alias** shortens a long name: `namespace fs = std::filesystem;`.

**An unnamed namespace** in a `.cpp` file makes its contents private to that file:

```cpp
namespace {
    int helper(int x) { return x * 2; }   // invisible to other files
}
```

It is a good home for small helpers, because they can never clash with another file's helpers.

## From experience

Give every project one short namespace of its own, and add inner ones only for clearly separate parts. Deep nesting makes names long and adds little.

## Common mistakes

- **`using namespace` in a header.**
- **Defining a function outside its namespace** in the `.cpp` file. The linker then cannot find it.
- **Adding your own names to `std`.** With a few special exceptions, it is not allowed.

## Check yourself

1. What does `::` mean in `std::cout`?
2. Put a function `area` in a namespace `geometry` and call it.
3. Why is `using namespace std;` worse in a header than in a `.cpp` file?

## Answers

1. "The `cout` that belongs to the namespace `std`."
2. `namespace geometry { double area(double w, double h) { return w * h; } }`, called with `geometry::area(3, 4)`.
3. Every file that includes the header is forced to accept it, often without knowing.
