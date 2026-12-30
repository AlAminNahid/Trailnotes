---
title: Static data members
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **static data member** belongs to the **class**, not to any object. There is exactly **one** copy, shared by all objects, and it exists even when there are none.

## Think of a classroom scoreboard

Each student has their own notebook (ordinary members). There is one scoreboard on the wall that everyone shares (the static member).

## Counting objects

```cpp
#include <iostream>
using namespace std;

class Player {
public:
    static int count;               // declaration
    Player()  { count++; }
    ~Player() { count--; }
};

int Player::count = 0;              // definition: exactly once

int main() {
    cout << Player::count << endl;  // no objects needed
    Player a, b;
    cout << Player::count << endl;
    {
        Player c;
        cout << Player::count << endl;
    }
    cout << Player::count << endl;
    return 0;
}
```

```text
0
2
3
2
```

## Declaration and definition

The line in the class only declares it. The line outside creates the storage. Forgetting it gives a **linker error**. Since C++17 you can do both at once with `inline`:

```cpp
class Player {
public:
    inline static int count = 0;
};
```

For compile-time constants, use `static constexpr`:

```cpp
class Game {
public:
    static constexpr int MAX_PLAYERS = 4;
};
```

## Access

Write `Player::count`. It can also be reached through an object, but that hides the fact that it is shared.

A static member does not add to the size of each object.

## Real uses

- Counting instances.
- Generating unique ID numbers.
- Constants and settings that belong to the type.

## A serious warning

A changeable static member is a **global variable** wearing a class name. Any object can alter it, it makes tests depend on each other, and in multithreaded programs it needs protection such as `std::atomic`. Keep them private where possible, and prefer constant ones.

The `Player` example above counts correctly only if copies are not made; a copied object would skip `count++` unless you also write a copy constructor.

## Common mistakes

- **Missing the definition outside the class.**
- **Resetting it in the constructor.**
- **Expecting each object to have its own copy.**

## Check yourself

1. Give each new `Ticket` the next number: 1, 2, 3.
2. Why can `Player::count` be read before any player exists?
3. What is risky about many changeable static members?

## Answers

1. The shared counter is increased for each new ticket:

   ```cpp
   class Ticket {
       inline static int last = 0;
       int number;
   public:
       Ticket() : number(++last) {}
       int getNumber() const { return number; }
   };
   ```

2. It belongs to the class and exists for the whole run of the program.
3. They behave like global variables: any code with access can change them, tests affect each other, and several threads can collide.
