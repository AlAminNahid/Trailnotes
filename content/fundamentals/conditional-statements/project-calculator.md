---
title: "Project: simple calculator"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Your first complete program: it takes input, makes a decision, handles mistakes and shows a result. Try to build it yourself before you look at the solution.

## What it does

The user types a calculation such as `12 / 5`. The program prints the answer.

```text
Enter a calculation, such as 12 / 5: 12 / 5
12 / 5 = 2.4
```

It must also cope with trouble:

```text
Enter a calculation, such as 12 / 5: 8 / 0
You cannot divide by zero.
```

## What you practise

Variables, input and output, `double`, `if`, `switch` and input checking.

## Plan first

1. **Input:** a number, an operator character and another number.
2. **Process:** choose the calculation that matches the operator.
3. **Output:** the result, or a clear message.

**Cases to test:** each of the four operators, division by zero, an unknown operator such as `?`, and letters instead of numbers.

## Hints

- `cin >> a >> op >> b` reads all three parts. The spaces do not matter.
- Check that the reading worked **before** using the values.
- A `bool` named `valid` can record whether there is a result to print.

## One solution

```cpp
#include <iostream>
using namespace std;

int main() {
    double a = 0, b = 0;
    char op = ' ';

    cout << "Enter a calculation, such as 12 / 5: ";
    if (!(cin >> a >> op >> b)) {
        cout << "Please type a number, an operator and a number." << endl;
        return 1;
    }

    double result = 0;
    bool valid = true;

    switch (op) {
        case '+': result = a + b; break;
        case '-': result = a - b; break;
        case '*': result = a * b; break;
        case '/':
            if (b == 0) {
                cout << "You cannot divide by zero." << endl;
                valid = false;
            } else {
                result = a / b;
            }
            break;
        default:
            cout << "Unknown operator: " << op << endl;
            valid = false;
    }

    if (valid) {
        cout << a << " " << op << " " << b << " = " << result << endl;
    }
    return 0;
}
```

## Look at it again

- The result is printed in **one** place, not four. To change the format, you change one line.
- Every variable has a starting value.
- `b == 0` compares a `double` exactly. That is right here, because only an exact zero is the problem.

## Make it better

1. Add `%` for the remainder. It needs whole numbers, so think about what to do with `7.5 % 2`.
2. Add `^` for powers, using `pow` from `<cmath>`.
3. After you have learned loops, let the user do many calculations and type `q` to stop.
