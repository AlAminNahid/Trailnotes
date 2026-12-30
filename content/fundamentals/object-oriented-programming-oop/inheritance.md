---
title: Inheritance
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Inheritance** creates a new class from an existing one. The **derived** class receives the members of the **base** class and can add or change behaviour. It models an **"is a"** relationship.

## A first example

```cpp
#include <iostream>
#include <string>
using namespace std;

class Animal {
protected:
    string name;
public:
    Animal(string n) : name(n) {}
    void eat() const { cout << name << " eats" << endl; }
};

class Dog : public Animal {
public:
    Dog(string n) : Animal(n) {}     // build the base part first
    void bark() const { cout << name << " barks" << endl; }
};

int main() {
    Dog d("Rex");
    d.eat();      // inherited
    d.bark();     // its own
    return 0;
}
```

```text
Rex eats
Rex barks
```

## Access levels

| Member is | Inside the class | In derived classes | Everywhere else |
| --- | --- | --- | --- |
| `public` | Yes | Yes | Yes |
| `protected` | Yes | Yes | No |
| `private` | Yes | No | No |

Private members are still **part** of a derived object; it just cannot touch them directly. Use `public` inheritance for "is a". In a `class`, inheritance is private if you write nothing.

## Construction order

The base is constructed first, then the derived. Destruction runs in reverse. If the base has no default constructor, call one in the initializer list, as `Dog` does.

## Shapes of inheritance

- **Single:** one base.
- **Multilevel:** `Puppy : Dog : Animal`.
- **Hierarchical:** `Dog` and `Cat` both from `Animal`.
- **Multiple:** two or more bases. C++ allows it, but it can create ambiguity (the "diamond problem").

## The substitution test

Before inheriting, ask: **can a derived object be used everywhere the base is expected, without surprises?** This is the Liskov substitution principle. A penguin is a bird, but if `Bird` promises `fly()`, then `Penguin` breaks the promise. The design needs adjusting.

## Prefer composition when in doubt

A car **has an** engine; it is not an engine. Putting one object inside another is often simpler and more flexible than inheriting.

## Common mistakes

- **Inheriting just to reuse code.**
- **Deep hierarchies** that nobody can follow.
- **Redefining a non-virtual function** and expecting polymorphism.

## Check yourself

1. Is "`Library` inherits from `Book`" correct? Why not?
2. In what order do the constructors of `Puppy : Dog : Animal` run?
3. Create `Employee` and `Manager` classes.

## Answers

1. No. A library is not a book, it **has** books. Use composition.
2. `Animal`, then `Dog`, then `Puppy`.
3. A manager is an employee with something extra:

   ```cpp
   class Employee {
   protected:
       string name;
   public:
       Employee(string n) : name(n) {}
       void work() const { cout << name << " works" << endl; }
   };

   class Manager : public Employee {
       int teamSize;
   public:
       Manager(string n, int size) : Employee(n), teamSize(size) {}
       void report() const { cout << name << " leads " << teamSize << endl; }
   };
   ```
