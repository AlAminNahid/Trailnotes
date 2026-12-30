---
title: Operator precedence and associativity
reviewed: 2026-12-30
reviewEveryMonths: 12
---

When an expression has several operators, two rules decide how it is grouped. **Precedence** says which operator binds first. **Associativity** says how operators of equal precedence group.

## The levels you need

Highest first:

| Level | Operators | Grouping |
| --- | --- | --- |
| 1 | `x++` `x--` | left to right |
| 2 | `!` `++x` `--x` unary `-` | right to left |
| 3 | `*` `/` `%` | left to right |
| 4 | `+` `-` | left to right |
| 5 | `<<` `>>` | left to right |
| 6 | `<` `<=` `>` `>=` | left to right |
| 7 | `==` `!=` | left to right |
| 8 | `&&` | left to right |
| 9 | `\|\|` | left to right |
| 10 | `?:` `=` `+=` and similar | right to left |

The bitwise operators `&`, `^` and `|` sit between levels 7 and 8, below `==`. That surprises people, so always bracket them: `(flags & 1) == 0`.

The idea to remember: **arithmetic, then comparison, then logic, then assignment.**

## Examples

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << 2 + 3 * 4 << endl;          // * first
    cout << (2 + 3) * 4 << endl;        // brackets first
    cout << 100 / 10 * 2 << endl;       // same level: left to right
    cout << 10 - 4 - 3 << endl;
    cout << (5 > 3 && 2 > 4) << endl;
    return 0;
}
```

```text
14
20
20
3
0
```

Assignment groups from the right: `a = b = 5` means `a = (b = 5)`.

## Grouping is not evaluation order

This trips up even experienced people. Precedence decides how operands are **grouped**, not which function is **called** first. In `f() + g() * h()`, the multiplication groups `g()` with `h()`, but the language does not promise the order in which the three functions run. If order matters, use separate statements.

## A trap with `cout`

```cpp
cout << a > b;       // error or nonsense: << binds before >
cout << (a > b);     // correct
```

## From experience

Nobody should need a table to read your code. When operators of different kinds meet, add brackets:

```cpp
bool ok = a > 0 && b > 0 || c;       // legal, but the reader must think
bool ok = (a > 0 && b > 0) || c;     // obvious
```

For long calculations, split the work into named variables.

## Common mistakes

- **Writing an average as `a + b / 2`.** Use `(a + b) / 2.0`.
- **Assuming `&&` and `||` have equal precedence.**
- **Relying on the order of function calls inside one expression.**

## Check yourself

1. Evaluate `8 + 6 / 3 * 2 - 1`.
2. Add brackets to show how `x > 1 || y > 2 && z` is grouped.
3. Why does `1 / 2 * 8` give `0`?

## Answers

1. `11`. `6 / 3` is 2, `2 * 2` is 4, and `8 + 4 - 1` is 11.
2. `(x > 1) || ((y > 2) && z)`.
3. The two operators have equal precedence and group from the left. `1 / 2` is 0 with whole numbers, and `0 * 8` is 0.
