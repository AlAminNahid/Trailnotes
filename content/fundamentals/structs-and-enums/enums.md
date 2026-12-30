---
title: Enums
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **enumeration**, or **enum**, is a type whose values are a fixed list of names. Use one when a variable can only be one of a few known options: a day, a status, a direction.

## Think of a traffic light

It is red, yellow or green. It is never "7", and never "gren". An enum gives your program the same certainty.

## The problem it solves

```cpp
int status = 2;                 // what is 2?
string state = "shiped";        // a typing mistake nobody notices
```

Numbers have no meaning, and text can be misspelt. With an enum, the compiler checks every name.

## enum class

```cpp
#include <iostream>
#include <string>
using namespace std;

enum class Status { Pending, Shipped, Delivered };

string toText(Status s) {
    switch (s) {
        case Status::Pending:   return "Waiting to be sent";
        case Status::Shipped:   return "On its way";
        case Status::Delivered: return "Arrived";
    }
    return "Unknown";
}

int main() {
    Status order = Status::Shipped;
    cout << toText(order) << endl;

    if (order != Status::Delivered) {
        cout << "Not here yet" << endl;
    }
    return 0;
}
```

```text
On its way
Not here yet
```

You always write the type name first: `Status::Shipped`. A misspelling such as `Status::Shiped` does not compile.

C++ cannot print an enum's name by itself, which is why a function like `toText` is so common.

## Enum and switch are partners

There is no `default` in that `switch`, on purpose. If you later add `Cancelled` to the enum, `-Wall` warns you that a `switch` does not handle it. The compiler becomes your checklist.

## The numbers underneath

Each name is stored as an integer, starting at 0. You can choose the values and convert on purpose:

```cpp
#include <iostream>
using namespace std;

enum class Level { Low = 1, Medium = 5, High = 10 };

int main() {
    Level l = Level::Medium;
    cout << static_cast<int>(l) << endl;
    return 0;
}
```

```text
5
```

Choose the values yourself when they are saved in a file or sent to another program. Otherwise adding a name in the middle would change the meaning of old data.

## Going deeper: the older plain enum

```cpp
enum Colour { Red, Green, Blue };
```

A plain `enum` has two weaknesses. Its names spill into the surrounding code, so two enums cannot both contain `Red`. And its values silently become integers, so nonsense such as `Red + 5` compiles. `enum class` fixes both. **Prefer `enum class`.**

## From experience

Look for functions with several `bool` parameters. `open(true, false)` tells a reader nothing. `open(Mode::ReadOnly, Create::No)` explains itself. Replacing booleans with small enums is a cheap change that makes code far easier to read.

## Common mistakes

- **Forgetting the type name.** Write `Status::Pending`, not `Pending`.
- **Trying to print an `enum class` directly.**
- **Converting any integer to an enum without checking it.** `static_cast<Status>(99)` compiles and matches none of your names.

## Check yourself

1. Create an enum for the four card suits.
2. Why is `enum class` safer than a plain `enum`?
3. What is the benefit of leaving out `default` in a `switch` over an enum?

## Answers

1. `enum class Suit { Clubs, Diamonds, Hearts, Spades };`
2. Its names stay inside the type, and its values do not silently turn into integers.
3. The compiler can warn you when a value is not handled, for example after you add a new one.
