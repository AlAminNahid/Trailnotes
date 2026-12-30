---
title: Polymorphism
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Polymorphism** means "many forms": the same name or call behaves differently depending on what it works with.

## Two kinds

| Kind | Chosen | Mechanism |
| --- | --- | --- |
| Compile-time | While building | Function and operator overloading, templates |
| Run-time | While running | Virtual functions |

Overloading you have seen: `square(int)` and `square(double)`. The rest of this note is about run-time polymorphism.

## Virtual functions

```cpp
#include <iostream>
using namespace std;

class Animal {
public:
    virtual void speak() const { cout << "..." << endl; }
    virtual ~Animal() = default;
};

class Dog : public Animal {
public:
    void speak() const override { cout << "Woof" << endl; }
};

class Cat : public Animal {
public:
    void speak() const override { cout << "Meow" << endl; }
};

void makeSpeak(const Animal& a) {   // knows only about Animal
    a.speak();
}

int main() {
    Dog d;
    Cat c;
    makeSpeak(d);
    makeSpeak(c);
    return 0;
}
```

```text
Woof
Meow
```

`virtual` tells C++ to pick the function by the **actual object**, not by the type of the reference. Remove it and both calls print `...`.

- Polymorphism works through a **pointer or reference** to the base.
- `override` asks the compiler to verify that you really are overriding. Always write it.

## Abstract classes

A **pure virtual** function (`= 0`) has no usable version in the base. A class with one is **abstract**: you cannot create objects of it. It defines a contract that derived classes must fulfil.

```cpp
class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
```

## Two traps

**Virtual destructor.** If you delete a derived object through a base pointer, the base destructor must be `virtual`, otherwise the behaviour is undefined.

**Slicing.** Passing a `Dog` **by value** as an `Animal` copies only the animal part, and the dog behaviour is lost. Pass by reference or pointer.

## Going deeper: how it works

Most compilers give each class with virtual functions a table of function addresses (a **vtable**), and each object a hidden pointer to it. A virtual call looks up the address at run time. The cost is tiny and rarely worth worrying about.

## From experience

Polymorphism is the cure for code like `if (type == "dog") ... else if (type == "cat") ...` repeated all over a project. Put the behaviour in the classes, and adding a new type touches one place.

## Common mistakes

- **Forgetting `virtual`** in the base.
- **A slightly different signature**, which creates a new function. `override` catches it.
- **Passing by value.**

## Check yourself

1. What prints if `speak` is not virtual?
2. Why can you not create a `Shape`?
3. Add a `Cow` without changing `makeSpeak`.

## Answers

1. `...` twice. The function is then chosen by the type of the reference, `Animal`. (You would also have to remove `override`, or the code would not compile.)
2. It has a pure virtual function, so it is incomplete. There is no `area` to run.
3. Derive a new class from the `Animal` in this note:

   ```cpp
   class Animal {
   public:
       virtual void speak() const { cout << "..." << endl; }
       virtual ~Animal() = default;
   };

   class Cow : public Animal {
   public:
       void speak() const override { cout << "Moo" << endl; }
   };
   ```

   `makeSpeak` accepts it unchanged.
