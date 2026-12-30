---
title: Core OOP principles
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Four ideas underpin object oriented design. Understand what **problem** each solves, not only its definition.

| Principle | In one line | Problem it solves |
| --- | --- | --- |
| Encapsulation | Keep data with its rules and guard it | Anyone can break your data |
| Abstraction | Show what it does, hide how | Too much detail to think about |
| Inheritance | Build a specialised type from a general one | Repeating shared code |
| Polymorphism | One interface, many behaviours | Long `if` chains on types |

## 1. Encapsulation

Data is private, and changes go through functions that enforce rules. A thermostat lets you turn a dial, not touch the wiring.

## 2. Abstraction

You drive a car with a wheel and pedals without knowing how the engine burns fuel. Good code offers `sendEmail(to, message)` and hides the network details inside.

Encapsulation **protects**. Abstraction **simplifies**.

## 3. Inheritance

A `Dog` **is an** `Animal`, so it receives what all animals share and adds its own.

## 4. Polymorphism

The same call, `shape.area()`, does the right thing for a circle or a square.

## All four in one program

```cpp
#include <iostream>
#include <memory>
#include <vector>
using namespace std;

class Shape {                                   // abstraction
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};

class Square : public Shape {                   // inheritance
    double side;                                // encapsulation
public:
    Square(double s) : side(s) {}
    double area() const override { return side * side; }
};

class Circle : public Shape {
    double radius;
public:
    Circle(double r) : radius(r) {}
    double area() const override { return 3.14159 * radius * radius; }
};

int main() {
    vector<unique_ptr<Shape>> shapes;
    shapes.push_back(make_unique<Square>(2));
    shapes.push_back(make_unique<Circle>(1));

    for (const auto& s : shapes) {
        cout << s->area() << endl;              // polymorphism
    }
    return 0;
}
```

```text
4
3.14159
```

To add a triangle you write a new class. The loop does not change. That is the payoff.

## Where to go next: SOLID

Professionals build on these with five design guidelines called **SOLID**. The most useful to start with: give each class **one responsibility**, and design so you can **add** behaviour without rewriting working code.

## From experience

Do not build deep class hierarchies to look sophisticated. Most good designs use small classes, combined, with inheritance only where "is a" is genuinely true.

## Common mistakes

- **Getters and setters for everything**, which exposes data with extra steps.
- **Inheriting only to reuse code.**
- **Adding abstraction for needs you do not have yet.**

## Check yourself

1. Which principle keeps a balance from going negative?
2. Give a real example of abstraction from your phone.
3. Add a `Rectangle` to the program. What did you have to change?

## Answers

1. Encapsulation.
2. For example, tapping the camera button. You do not see how the sensor, focus and storage work.
3. You write one new class and add one object to the list. The loop stays the same:

   ```cpp
   class Shape {
   public:
       virtual double area() const = 0;
       virtual ~Shape() = default;
   };

   class Rectangle : public Shape {
       double width, height;
   public:
       Rectangle(double w, double h) : width(w), height(h) {}
       double area() const override { return width * height; }
   };
   ```
