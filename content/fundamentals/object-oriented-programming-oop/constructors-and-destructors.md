---
title: Constructors and destructors
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **constructor** runs automatically when an object is created, to put it in a valid starting state. A **destructor** runs automatically when the object is destroyed, to clean up.

## Constructors

A constructor has the **same name as the class** and **no return type**. It can be overloaded.

```cpp
#include <iostream>
#include <string>
using namespace std;

class Student {
    string name;
    int age;

public:
    Student() : name("Unknown"), age(0) {}              // default
    Student(string n, int a) : name(n), age(a) {}       // with values

    void print() const { cout << name << " " << age << endl; }
};

int main() {
    Student a;
    Student b("Ada", 20);
    a.print();
    b.print();
    return 0;
}
```

```text
Unknown 0
Ada 20
```

## The initializer list

The part after `:` **initializes** members directly. Assigning inside the braces first creates them and then overwrites them. The list is required for `const` members and references.

Members are initialized in the order they are **declared in the class**, not the order in the list.

## Destructors

Named `~ClassName`, with no parameters.

```cpp
#include <iostream>
#include <string>
using namespace std;

class Tracer {
    string label;
public:
    Tracer(string l) : label(l) { cout << "open " << label << endl; }
    ~Tracer() { cout << "close " << label << endl; }
};

int main() {
    Tracer first("A");
    Tracer second("B");
    cout << "working" << endl;
    return 0;
}
```

```text
open A
open B
working
close B
close A
```

Destruction happens in **reverse order** of creation.

## Why this matters: RAII

Because destructors run automatically, even when a function leaves early, an object can safely own a file, a lock or memory. Acquire it in the constructor, release it in the destructor. This idea is central to good C++.

## Going deeper

- **Copy constructor:** `Student(const Student& other)` makes a new object from an existing one.
- **Rule of zero:** prefer members such as `string` and `vector` that clean up themselves, so you write no destructor at all.
- **Rule of three or five:** if a class manages a raw resource and needs a destructor, it usually needs custom copy and move operations too. The next note, Copy and move, shows how.
- **`explicit`** on a one-parameter constructor stops surprising automatic conversions.

## Common mistakes

- **Writing a return type** on a constructor.
- **Writing `Student a();`**, which declares a function, not an object.
- **Leaving members uninitialized.**

## Check yourself

1. In what order are three local objects destroyed?
2. Add a constructor to a `Rectangle` class.
3. Why is the initializer list preferred?

## Answers

1. In reverse order of creation: third, second, first.
2. One version:

   ```cpp
   class Rectangle {
       double width, height;
   public:
       Rectangle(double w, double h) : width(w), height(h) {}
       double area() const { return width * height; }
   };
   ```

3. It gives members their value directly, without first creating and then overwriting them. For `const` members and references it is the only way.
