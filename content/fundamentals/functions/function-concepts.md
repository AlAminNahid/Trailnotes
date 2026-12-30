---
title: Function concepts
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Beyond the basics, a few ideas make functions far more expressive: return paths, overloading, default arguments and recursion.

## Return values

`return` ends the function at once. A function that promises a value must return one on **every** path. Reaching the closing brace without a `return` is undefined behaviour in C++, even if the caller ignores the result. (`main` is the one exception: it returns `0` by itself.)

```cpp
int absolute(int n) {
    if (n < 0) return -n;
    return n;
}
```

## Overloading

Several functions may share a name if their **parameter lists** differ. The compiler chooses by the arguments. A different return type alone is not enough.

## Default arguments

A parameter can have a default, used when the argument is omitted. Defaults must be the **last** parameters.

```cpp
#include <iostream>
#include <string>
using namespace std;

int square(int n)       { return n * n; }
double square(double n) { return n * n; }

void greet(const string& name, const string& word = "Hello") {
    cout << word << ", " << name << "!" << endl;
}

int main() {
    cout << square(4) << " " << square(2.5) << endl;
    greet("Ada");
    greet("Ada", "Hi");
    return 0;
}
```

```text
16 6.25
Hello, Ada!
Hi, Ada!
```

## Recursion

A **recursive** function calls itself on a smaller version of the problem. It needs:

- a **base case** that stops, and
- a **recursive case** that moves towards it.

```cpp
#include <iostream>
using namespace std;

long long factorial(int n) {
    if (n <= 1) return 1;              // base case
    return n * factorial(n - 1);       // recursive case
}

int main() {
    cout << factorial(5) << endl;
    return 0;
}
```

```text
120
```

```text
factorial(3)
  = 3 * factorial(2)
  = 3 * (2 * factorial(1))
  = 3 * (2 * 1)
  = 6
```

Each pending call occupies space on the call stack. Too deep, and you get a **stack overflow**. For simple repetition a loop is cheaper; recursion shines on naturally nested things such as folders and trees. Note also that `factorial(21)` no longer fits in a `long long`. The Data Structures and Algorithms roadmap is the place to study recursion in depth.

## Pure functions

A **pure function** depends only on its inputs and changes nothing outside itself. The same input always gives the same answer. Such functions are the easiest to test and trust.

## Writing good functions

- One job, described by the name.
- Short enough to read at a glance.
- Few parameters.
- No surprising side effects: a function called `getTotal` should not change anything.

## Common mistakes

- **Recursion with no reachable base case.**
- **Overloading by return type only.**
- **A missing `return` on one branch.**

## Check yourself

1. Write a recursive function that sums 1 to `n`.
2. Overload `describe` for an `int` and a `string`.
3. Is a function that reads from the keyboard pure? Why?

## Answers

1. The base case is 0:

   ```cpp
   int sumTo(int n) {
       if (n <= 0) return 0;
       return n + sumTo(n - 1);
   }
   ```

2. Two functions with the same name and different parameters:

   ```cpp
   void describe(int n) { cout << "Number " << n << endl; }
   void describe(const string& s) { cout << "Text " << s << endl; }
   ```

3. No. Its result depends on what the user types, not only on its parameters.
