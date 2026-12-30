---
title: Relational operators
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Relational operators** compare two values and produce a `bool`. They are the questions that drive every decision and loop.

| Operator | Question | `5` and `8` |
| --- | --- | --- |
| `==` | Equal? | `false` |
| `!=` | Different? | `true` |
| `<` | Less than? | `true` |
| `>` | Greater than? | `false` |
| `<=` | Less than or equal? | `true` |
| `>=` | Greater than or equal? | `false` |

## In code

```cpp
#include <iostream>
using namespace std;

int main() {
    int mark = 40;
    cout << boolalpha;
    cout << (mark > 40) << endl;
    cout << (mark >= 40) << endl;
    cout << (mark == 40) << endl;
    cout << (mark != 40) << endl;
    return 0;
}
```

```text
false
true
true
false
```

The brackets matter here, because `<<` binds more tightly than comparisons.

## `=` is not `==`

`x = 5` **stores** 5 in `x`. `x == 5` **asks** whether `x` is 5. The classic bug:

```cpp
if (x = 0) { }   // stores 0, then tests 0: never runs
```

Compiling with `-Wall` warns you.

## Ranges need two comparisons

```cpp
if (10 < x < 20)          // wrong: (10 < x) gives 0 or 1, which is always < 20
if (x > 10 && x < 20)     // right
```

## Comparing other types

- **Characters** compare by their codes, so `'a' < 'b'`, and `'Z' < 'a'`.
- **`std::string`** compares in dictionary order by character code.
- **`double`** values should be compared with a tolerance, not `==`.
- **Signed and unsigned** mixed comparisons can give surprising results.

## Boundaries are where bugs live

"Pass at 40" means `>=`, and "more than 40" means `>`. For every comparison, test the value **on** the boundary and one either side: 39, 40 and 41. Professionals call this **boundary testing**, and it catches a remarkable number of errors.

## Common mistakes

- **`=` in place of `==`.**
- **Chaining comparisons.**
- **Using `>` when the rule says "at least".**

## Check yourself

1. Write a condition for "age from 13 to 19 inclusive".
2. Which values would you test for "discount when the total is over 100"?
3. Why is `"apple" < "banana"` true when both are `std::string`?

## Answers

1. `age >= 13 && age <= 19`.
2. 99, 100 and 101 (or 99.99, 100 and 100.01 for prices). Exactly 100 should get no discount.
3. Strings are compared character by character, and `'a'` has a smaller code than `'b'`.
