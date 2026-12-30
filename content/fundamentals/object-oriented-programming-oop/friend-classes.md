---
title: Friend classes
reviewed: 2026-12-30
reviewEveryMonths: 12
---

When a class declares another as a **friend class**, **every** member function of that other class can access its private and protected members.

## Think of a mechanic

A car keeps its engine out of reach of drivers. A mechanic is trusted to open it and work on any part.

## Example

```cpp
#include <iostream>
using namespace std;

class Engine {
    int temperature = 90;
    friend class Mechanic;          // trust the whole class
};

class Mechanic {
public:
    void inspect(const Engine& e) const {
        cout << e.temperature << endl;
    }
    void cool(Engine& e) const {
        e.temperature -= 10;
    }
};

int main() {
    Engine engine;
    Mechanic m;
    m.inspect(engine);
    m.cool(engine);
    m.inspect(engine);
    return 0;
}
```

```text
90
80
```

## Three rules

| Rule | Meaning |
| --- | --- |
| **Not mutual** | `Engine` cannot see `Mechanic`'s private members |
| **Not inherited** | A class derived from `Mechanic` is not a friend |
| **Not transitive** | A friend of `Mechanic` is not a friend of `Engine` |

## Where it is reasonable

- Two classes that are really **one design** split in two, such as a container and its iterator.
- A **builder** that sets up an object's private state.
- A **test class** that needs to inspect internals, though testing through the public interface is usually better.

## The cost

Friendship creates **tight coupling**: change `Engine`'s private data and `Mechanic` may break. The whole point of private members was to be free to change them.

## From experience

Treat a friend class as something that needs justifying in a code review. Often the better design is a small public function that does exactly what the other class needs, or moving the behaviour into the class that owns the data.

## Common mistakes

- **Expecting friendship to work both ways.**
- **Making many classes friends**, which removes encapsulation in practice.
- **Using it to silence an access error** without rethinking the design.

## Check yourself

1. Can `Engine` read a private member of `Mechanic` here?
2. Give one example where two classes belong closely together.
3. How could `Engine` offer cooling without any friend?

## Answers

1. No. Friendship works in one direction only.
2. A linked list and its node, or a container and its iterator.
3. With a public function that keeps control of the rules, such as `void coolBy(int degrees)`.
