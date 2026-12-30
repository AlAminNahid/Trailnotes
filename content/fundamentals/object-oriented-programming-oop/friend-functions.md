---
title: Friend functions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **friend function** is a function that is **not** a member of a class but is allowed to access its private and protected members. The class grants this by declaring it with `friend`.

## Think of a trusted neighbour

Your house is private. You give one neighbour a key. They are not family, but you have chosen to trust them.

## Basic example

```cpp
#include <iostream>
using namespace std;

class Box {
    int width = 5;
    friend void show(const Box& b);    // grant access
};

void show(const Box& b) {              // ordinary function
    cout << b.width << endl;
}

int main() {
    Box box;
    show(box);                         // not box.show()
    return 0;
}
```

```text
5
```

## The most useful case: printing with `<<`

In `cout << point`, the left operand is the stream, so the operator cannot be a member of `Point`. A friend solves this:

```cpp
#include <iostream>
using namespace std;

class Point {
    int x, y;
public:
    Point(int a, int b) : x(a), y(b) {}

    friend ostream& operator<<(ostream& out, const Point& p) {
        return out << "(" << p.x << ", " << p.y << ")";
    }
};

int main() {
    Point p(2, 3);
    cout << p << endl;
    return 0;
}
```

```text
(2, 3)
```

Returning the stream is what allows chaining.

## The rules

- Friendship is **granted by the class**. A function cannot claim it.
- A friend is not a member: it has no `this` and receives the object as a parameter.
- Where the `friend` line sits (`public` or `private`) makes no difference.

## Does it break encapsulation?

It widens who can see inside, so use it sparingly. But a friend is named explicitly by the class, so it is still a controlled, visible list. It is often **better** than adding public getters that open the data to everyone.

## From experience

Before adding a friend, ask: can the function do its job using the public interface? If yes, do not make it a friend. Operators are the common, accepted exception.

## Common mistakes

- **Calling it as `box.show()`.**
- **Writing `friend` on the definition** outside the class.
- **Using friends to avoid designing a proper interface.**

## Check yourself

1. Add a friend that compares two `Box` widths.
2. Why can `operator<<` not be an ordinary member?
3. When would a public getter be better than a friend?

## Answers

1. Inside `Box`: `friend bool isWider(const Box& a, const Box& b) { return a.width > b.width; }`
2. A member function needs its own object on the left side. In `cout << p`, the left side is the stream.
3. When many parts of the program have a good reason to read the value, and reading it breaks no rule.
