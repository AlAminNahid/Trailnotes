---
title: Operator overloading
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Operator overloading** lets your own types use symbols such as `+`, `==` and `<<`. You have used it since your first program: `cout << "Hi"` and `string + string` are both overloaded operators.

## Think of the word "add"

You add numbers, you add sugar to tea, you add a friend to a group. The word is the same, and its meaning depends on what it is applied to. Operators can work like that too, as long as the meaning stays natural.

## An operator is a function

`a + b` for your own type calls a function named `operator+`. You write that function:

```cpp
#include <iostream>
using namespace std;

class Money {
    long long cents;
public:
    explicit Money(long long c) : cents(c) {}

    Money& operator+=(const Money& other) {     // changes this object
        cents += other.cents;
        return *this;
    }

    bool operator==(const Money& other) const { return cents == other.cents; }
    bool operator<(const Money& other) const { return cents < other.cents; }

    friend ostream& operator<<(ostream& out, const Money& m) {
        out << m.cents / 100 << ".";
        if (m.cents % 100 < 10) out << "0";
        return out << m.cents % 100;
    }
};

Money operator+(Money a, const Money& b) {      // makes a new object
    a += b;
    return a;
}

int main() {
    Money tea(250), cake(455);
    Money total = tea + cake;
    cout << total << endl;
    cout << boolalpha << (tea < cake) << " " << (tea == cake) << endl;
    return 0;
}
```

```text
7.05
true false
```

(To keep it short, this version handles only amounts of zero or more.)

## Member or free function?

| Operator | Usually |
| --- | --- |
| `+=`, `-=`, `[]`, `=`, `()` | Member: it works on this object |
| `+`, `-`, `*` | Free function, built from `+=` |
| `<<`, `>>` with streams | Free function, because the stream is on the left |
| `==`, `<` | Either |

Notice the pattern: `+=` changes the object and returns `*this`. `+` receives a **copy**, uses `+=` on it and returns the result. The arithmetic is written once.

## Comparison made easy

Since C++20, one line gives you all six comparisons. It compares the members in the order they are declared:

```cpp
#include <iostream>
#include <compare>
using namespace std;

struct Version {
    int major = 0;
    int minor = 0;
    auto operator<=>(const Version&) const = default;
};

int main() {
    Version a{1, 4}, b{2, 0};
    cout << boolalpha << (a < b) << " " << (a == b) << " " << (a >= b) << endl;
    return 0;
}
```

```text
true false false
```

`<=>` is nicknamed the **spaceship operator**.

## The limits

- You cannot invent new symbols.
- You cannot change precedence or the number of operands.
- At least one operand must be your own type, so `2 + 2` is safe from you.
- `.`, `::`, `?:` and `sizeof` cannot be overloaded.

## Going deeper: indexing

A class that holds a collection often provides `[]` in two versions, one for reading and one for changing:

```cpp
class Scores {
    int values[10] = {};
public:
    int& operator[](int i) { return values[i]; }
    int operator[](int i) const { return values[i]; }
};
```

Returning a reference is what makes `scores[2] = 50;` work.

## From experience

Overload an operator only when its meaning is **obvious without reading the code**. Adding two amounts of money: yes. Using `+` to add a customer to a shop: no, write `addCustomer`. A good rule is to behave as `int` does.

## Common mistakes

- **Surprising meanings**, such as `-` that changes its left side.
- **Forgetting to return `*this`** from `+=`, or the stream from `<<`.
- **Leaving out `const`**, so that constant objects cannot be compared.
- **Overloading `&&` or `||`.** They lose their short-circuit behaviour.

## Check yourself

1. What does `a += b` return, and why?
2. Write `operator==` for a struct `Point` with `x` and `y`.
3. Why can `operator<<` for printing not be a member of `Money`?

## Answers

1. A reference to the changed object, `*this`, so that it can be used in a longer expression, as with `int`.
2. As a free function: `bool operator==(const Point& a, const Point& b) { return a.x == b.x && a.y == b.y; }`
3. A member operator needs its own class on the left. In `cout << m`, the left side is the stream.
