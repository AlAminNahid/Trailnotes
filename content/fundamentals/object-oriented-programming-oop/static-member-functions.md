---
title: Static member functions
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **static member function** belongs to the class itself. You can call it without any object.

## The key difference

Ordinary member functions receive a hidden pointer, `this`, to the object they were called on. A static function has **no `this`**. Therefore it can use static members directly, but not ordinary data or ordinary functions, unless it is given an object.

## Example

```cpp
#include <iostream>
using namespace std;

class Temperature {
    static int conversions;
public:
    static double toFahrenheit(double celsius) {
        conversions++;
        return celsius * 9 / 5 + 32;
    }
    static int used() { return conversions; }
};

int Temperature::conversions = 0;

int main() {
    cout << Temperature::toFahrenheit(100) << endl;
    cout << Temperature::toFahrenheit(0) << endl;
    cout << Temperature::used() << endl;
    return 0;
}
```

```text
212
32
2
```

## Factory functions

A very common professional use: a function with a **descriptive name** that creates objects.

```cpp
#include <iostream>
using namespace std;

class Angle {
    double degrees;
    explicit Angle(double d) : degrees(d) {}    // private: use the factories
public:
    static Angle fromDegrees(double d) { return Angle(d); }
    static Angle fromTurns(double t)   { return Angle(t * 360); }
    double value() const { return degrees; }
};

int main() {
    Angle a = Angle::fromDegrees(90);
    Angle b = Angle::fromTurns(0.5);
    cout << a.value() << " " << b.value() << endl;
    return 0;
}
```

```text
90 180
```

Two constructors taking one `double` would be impossible. Two names solve it and make the call self-explanatory.

## Limits

A static function cannot be `const` or `virtual`, because both concern a particular object.

## From experience

If a helper does not need any class data, ask whether it needs to be in a class at all. In C++ a free function in a `namespace` is often the better home. Use a static function when it is strongly tied to the class.

## Common mistakes

- **Using `this` or an ordinary member** inside it.
- **Writing `static` again** on the definition outside the class.
- **Creating an object only to call it.**

## Check yourself

1. Why can a static function not read `name` of a student directly?
2. Write `MathUtil::square`.
3. What does a factory function give you that a constructor does not?

## Answers

1. It has no `this`, so it does not know **which** student's name is meant.
2. One version:

   ```cpp
   class MathUtil {
   public:
       static double square(double x) { return x * x; }
   };
   ```

   Call it with `MathUtil::square(4)`.
3. A descriptive name, and several ways to create an object from the same parameter types.
