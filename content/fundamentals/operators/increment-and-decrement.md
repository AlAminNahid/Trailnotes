---
title: Increment and decrement
reviewed: 2026-12-30
reviewEveryMonths: 12
---

`++` adds one to a variable and `--` subtracts one. Counting by one is so common that it has its own operators. The name C++ is a joke based on them: "one more than C".

## Basic use

```cpp
#include <iostream>
using namespace std;

int main() {
    int count = 5;
    count++;
    cout << count << endl;
    count--;
    count--;
    cout << count << endl;
    return 0;
}
```

```text
6
4
```

## Prefix and postfix

Both forms change the variable. They differ in the **value the expression gives back**:

- **Prefix** `++x`: increase first, then give the **new** value.
- **Postfix** `x++`: give the **old** value, then increase.

```cpp
#include <iostream>
using namespace std;

int main() {
    int a = 5;
    int b = ++a;    // a becomes 6, b gets 6

    int c = 5;
    int d = c++;    // d gets 5, c becomes 6

    cout << a << " " << b << endl;
    cout << c << " " << d << endl;
    return 0;
}
```

```text
6 6
6 5
```

When the result is not used, as in a `for` loop step, both behave the same.

## The dangerous zone

Never change a variable twice in one expression, or change it and also use it elsewhere in the same expression:

```cpp
i = i++ + 1;          // confusing
int y = i++ + ++i;    // undefined behaviour
```

The order in which the parts are evaluated is not what you might assume, so the result is not reliable. Split it into two lines.

## Going deeper

For simple types, prefix and postfix cost the same. For complex objects such as iterators, postfix has to keep a copy of the old value, so many C++ developers write `++i` by habit.

## From experience

Use `++` on its own line or in a loop step. The moment a reader has to stop and work out which value is used, the code is too clever. Clear code beats short code.

## Common mistakes

- **Writing `x = x++;`.** Just write `x++;`.
- **Using `5++`.** Only variables can be incremented.
- **Confusing prefix with postfix** when the value is used.

## Check yourself

1. With `int n = 10;`, what does `cout << n--;` print, and what is `n` after it?
2. What does `cout << --n;` print next?
3. Rewrite `total = items[i++];` as two clear lines.

## Answers

1. It prints `10`, and afterwards `n` is `9`.
2. `8`. The value is reduced before it is used.
3. `total = items[i];` and then `i++;`.
