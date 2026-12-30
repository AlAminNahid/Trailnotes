---
title: Logical operators
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Logical operators** combine or reverse boolean values, so that one decision can depend on several conditions.

| Operator | Name | True when |
| --- | --- | --- |
| `&&` | AND | **both** sides are true |
| `\|\|` | OR | **at least one** side is true |
| `!` | NOT | the operand is false |

## Truth table

| a | b | `a && b` | `a \|\| b` | `!a` |
| --- | --- | --- | --- | --- |
| true | true | true | true | false |
| true | false | false | true | false |
| false | true | false | true | true |
| false | false | false | false | true |

## A cinema rule

> You may enter if you have a ticket, and you are an adult or are with one.

```cpp
#include <iostream>
using namespace std;

int main() {
    bool hasTicket = true;
    int age = 15;
    bool withAdult = true;

    bool canEnter = hasTicket && (age >= 18 || withAdult);
    cout << boolalpha << canEnter << endl;
    return 0;
}
```

```text
true
```

`&&` binds more tightly than `||`. Without the brackets the rule would let in anyone who is with an adult, ticket or not. **Always bracket a mix of the two.**

## Short-circuit evaluation

C++ evaluates left to right and **stops as soon as the answer is known**:

- In `a && b`, if `a` is false, `b` is never evaluated.
- In `a || b`, if `a` is true, `b` is never evaluated.

This is a tool, not just a detail. It protects dangerous operations:

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 10, count = 0;
    if (count != 0 && total / count > 5) {
        cout << "High average" << endl;
    } else {
        cout << "Skipped safely" << endl;
    }
    return 0;
}
```

```text
Skipped safely
```

The division never happens. Swap the two conditions and the program divides by zero.

## Going deeper: De Morgan's laws

These let you simplify negated conditions:

- `!(a && b)` is the same as `!a || !b`
- `!(a || b)` is the same as `!a && !b`

"Not (member and paid)" means "not a member **or** not paid".

## From experience

When a condition grows long, give its parts names: `bool isAdult = age >= 18;`. The `if` then reads like a sentence.

## Common mistakes

- **Using `&` or `|`** (bit operators) when you mean `&&` or `||`.
- **Writing `x == 1 || 2`.** This is always true. Write `x == 1 || x == 2`.
- **Mixing `&&` and `||` without brackets.**

## Check yourself

1. Write the condition for a weekend, given `day` from 1 (Monday) to 7.
2. Simplify `!(age < 18 || banned)`.
3. Why is the order important in `p != nullptr && p->isValid()`?

## Answers

1. `day == 6 || day == 7`.
2. `age >= 18 && !banned`.
3. If `p` is null, the left side is false and the right side is never evaluated. In the other order, the program would follow a null pointer first.
