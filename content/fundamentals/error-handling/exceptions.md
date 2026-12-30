---
title: Exceptions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **exception** is a way for a function to say, "I cannot do what you asked." It stops normal execution and jumps to code that knows how to deal with the problem.

## Think of a fire alarm

When there is a fire, nobody finishes the meeting first. The alarm interrupts everything, and trained people take over. If nothing is wrong, the alarm costs you nothing.

## Three keywords

- **`throw`** reports a problem.
- **`try`** marks code that might fail.
- **`catch`** handles the problem.

```cpp
#include <iostream>
#include <stdexcept>
using namespace std;

double divide(double a, double b) {
    if (b == 0) {
        throw invalid_argument("cannot divide by zero");
    }
    return a / b;
}

int main() {
    try {
        cout << divide(10, 4) << endl;
        cout << divide(10, 0) << endl;          // throws
        cout << "never printed" << endl;
    } catch (const invalid_argument& e) {
        cout << "Problem: " << e.what() << endl;
    }
    cout << "The program continues" << endl;
    return 0;
}
```

```text
2.5
Problem: cannot divide by zero
The program continues
```

The rest of the `try` block is skipped after the throw. `what()` returns the message.

## It travels upwards

If a function does not catch an exception, the function ends and its caller gets a chance, then the caller's caller. If nobody catches it, the program is terminated. This lets a deep function **detect** a problem while a higher one **decides** what to do.

## Exceptions from the library

You have already used functions that throw:

```cpp
#include <iostream>
#include <string>
#include <vector>
#include <stdexcept>
using namespace std;

int main() {
    try {
        int n = stoi("hello");                 // not a number
        cout << n << endl;
    } catch (const invalid_argument&) {
        cout << "That is not a number" << endl;
    }

    vector<int> v = {1, 2, 3};
    try {
        cout << v.at(10) << endl;              // no such element
    } catch (const exception& e) {
        cout << "Bad position" << endl;
    }
    return 0;
}
```

```text
That is not a number
Bad position
```

| Type | Meaning |
| --- | --- |
| `invalid_argument` | The value makes no sense |
| `out_of_range` | A position or number outside the limits |
| `runtime_error` | A problem that only appears while running |
| `exception` | The common base of them all |

`catch (const exception& e)` therefore catches every standard one. With several `catch` blocks, put the **most specific first**.

## Going deeper: cleaning up safely

When an exception leaves a block, C++ still runs the destructors of its local objects. This is called **stack unwinding**. A `vector`, a `string` or a file object cleans up after itself, but memory from a plain `new` is lost. It is one more reason to let objects own resources.

You can define your own type by building on a standard one: `class PaymentError : public runtime_error { using runtime_error::runtime_error; };`. This is ordinary inheritance, and the `using` part reuses the base constructors.

## From experience

- **Throw by value, catch by `const` reference.** This avoids copies and keeps the full type.
- **Catch only where you can do something useful**: retry, use a default, or tell the user.
- **Write messages for the person who must fix it.** "Cannot open prices.txt" is better than "error".

## Common mistakes

- **An empty `catch` block.** The problem is hidden and appears later, somewhere else.
- **Using exceptions for ordinary decisions**, such as leaving a loop.
- **Expecting an exception from `v[10]` or from integer division by zero.** Neither throws. Both are undefined behaviour.

## Check yourself

1. What happens to the lines after a `throw` in the same block?
2. Write a function `squareRoot` that throws for a negative number.
3. Why is `catch (const exception& e)` placed last?

## Answers

1. They are skipped. Execution jumps to the matching `catch`.
2. One version, using `<cmath>`:

   ```cpp
   double squareRoot(double x) {
       if (x < 0) throw invalid_argument("negative number");
       return sqrt(x);
   }
   ```

3. It matches every standard exception. Placed first, it would hide the more specific blocks after it.
