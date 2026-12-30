---
title: Composition and aggregation
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Objects are built from, and connected to, other objects. These are **"has a"** relationships, and the important question is **who owns whom**.

## Three relationships

| Relationship | Meaning | Lifetime of the part |
| --- | --- | --- |
| **Association** | Uses or knows about | Independent |
| **Aggregation** | Has, but does not own | Independent |
| **Composition** | Owns as a part | Ends with the whole |

A house and its rooms: **composition**. A team and its players: **aggregation**, since players continue if the team is dissolved.

## Both in one program

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Engine {
public:
    ~Engine() { cout << "engine scrapped" << endl; }
};

class Car {
    Engine engine;                  // composition: owned
};

struct Player { string name; };

class Team {
    vector<Player*> players;        // aggregation: borrowed
public:
    void add(Player* p) { players.push_back(p); }
    size_t size() const { return players.size(); }
};

int main() {
    Player ada{"Ada"};
    {
        Car car;
        Team team;
        team.add(&ada);
        cout << team.size() << endl;
    }
    cout << ada.name << " still here" << endl;
    return 0;
}
```

```text
1
engine scrapped
Ada still here
```

The car's engine was destroyed with it. The player outlived the team.

## How it looks in C++

- **Composition:** a member object (`Engine engine;`), or `unique_ptr<Engine>`.
- **Aggregation:** a pointer or reference to something owned elsewhere.

A pointer alone does not say which it is. Ownership does: **whoever must destroy it, owns it**.

## The danger in aggregation

The borrowed object must **live at least as long** as the borrower. If the player is destroyed while the team still points to it, the pointer dangles.

## Composition over inheritance

A well known design guideline: prefer building from parts to inheriting. Parts can be swapped, even while running, and the classes stay loosely connected.

```cpp
class Duck {
    FlyBehaviour* flying;   // change how it flies without new subclasses
};
```

## From experience

When you design classes, state the ownership aloud: "the order owns its lines, and refers to a customer." That one sentence decides whether to use a value, a `unique_ptr` or a plain reference, and prevents most lifetime bugs.

## Common mistakes

- **Using inheritance for "has a".**
- **Borrowing an object that dies first.**
- **Deleting something you only borrowed.**

## Check yourself

1. Classify: a book and its pages; a library and its members.
2. Who should delete the players?
3. Why can composition be more flexible than inheritance?

## Answers

1. A book and its pages: composition. A library and its members: aggregation, because the people exist without the library.
2. Whoever owns them. In the example they are ordinary local variables, so nobody calls `delete`. The team must never delete them.
3. A part can be replaced by another while the program runs, and the class depends only on what the part can do. An inheritance relationship is fixed when the code is compiled.
