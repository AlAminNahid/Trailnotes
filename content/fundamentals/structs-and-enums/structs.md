---
title: Structs
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **struct** groups several related values into one new type. Instead of three loose variables called `name`, `age` and `average`, you have one `Student`.

## Think of a form

A blank form has labelled boxes: name, age, average. The **struct** is the blank form. Each filled-in copy is a **variable** of that type.

## Define, create, use

```cpp
#include <iostream>
#include <string>
using namespace std;

struct Student {
    string name;
    int age = 0;            // a default value
    double average = 0;
};                          // the semicolon is required

int main() {
    Student a = {"Ada", 20, 91.5};
    Student b;
    b.name = "Alan";        // the dot reaches a member
    b.age = 22;

    cout << a.name << " " << a.average << endl;
    cout << b.name << " " << b.average << endl;
    return 0;
}
```

```text
Ada 91.5
Alan 0
```

The values inside are called **members**. Give numbers a default, so that no member is ever left with an unpredictable value.

## Why it matters

Compare the two ways of calling a function:

```cpp
void print(string name, int age, double average, string city);
void print(const Student& s);
```

With a struct, related data travels together. When you add a field later, you change the struct and not every function that passes it along.

## A list of structs

This combination handles a huge number of real tasks:

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct Item {
    string name;
    int priceInCents = 0;
    int quantity = 0;
};

int totalInCents(const vector<Item>& items) {
    int total = 0;
    for (const Item& item : items) {
        total += item.priceInCents * item.quantity;
    }
    return total;
}

int main() {
    vector<Item> basket = {{"Pen", 150, 4}, {"Book", 1200, 1}};
    cout << totalInCents(basket) << endl;
    return 0;
}
```

```text
1800
```

## Returning several values

A function returns one thing, but that thing can be a struct. **Structured bindings** (C++17) then unpack it:

```cpp
#include <iostream>
using namespace std;

struct Time { int hours; int minutes; };

Time split(int totalMinutes) {
    return {totalMinutes / 60, totalMinutes % 60};
}

int main() {
    auto [h, m] = split(135);
    cout << h << "h " << m << "m" << endl;
    return 0;
}
```

```text
2h 15m
```

## Pointers to structs

With a pointer `p`, write `p->name`. It is a short form of `(*p).name`. You will learn why it is needed so often in linked lists and trees.

## Going deeper: copying and comparing

Assigning one struct to another copies **every member**, and the two are then independent. Comparing with `==` does not work by default. Since C++20 you can ask for it with one line inside the struct:

```cpp
struct Point {
    int x = 0;
    int y = 0;
    bool operator==(const Point&) const = default;
};
```

C++20 also allows **designated initializers**, which name the members: `Point p = {.x = 3, .y = 4};`.

## From experience

When the same three or four parameters appear together in several functions, they want to be a struct. Finding these groups is one of the simplest ways to improve a messy program. If the data also has **rules** to protect, you are ready for a class, which comes with object oriented programming.

## Common mistakes

- **Forgetting the `;`** after the closing brace. The error often points to the next line.
- **Leaving number members without a default.**
- **Passing large structs by value.** Use `const Student&`.
- **Trying to `cout` a whole struct.** Print the members one by one.

## Check yourself

1. Define a struct for a book with a title, an author and a number of pages.
2. After `Student c = a; c.name = "Bob";`, what is `a.name`?
3. Write a function that returns the older of two students.

## Answers

1. One good version:

   ```cpp
   struct Book {
       string title;
       string author;
       int pages = 0;
   };
   ```

2. Still `"Ada"`. `c` is an independent copy.
3. `Student older(const Student& a, const Student& b) { return a.age >= b.age ? a : b; }`
