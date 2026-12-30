---
title: OOP fundamentals
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Object oriented programming** (OOP) organises a program around **objects**: units that keep related data together with the operations on that data.

So far your data lived in variables and your logic in separate functions. As programs grow, it becomes hard to know which functions may change which data. OOP puts them side by side and controls access.

## Class and object

- A **class** is a blueprint: it describes what something has and can do.
- An **object** (or instance) is a real thing built from that blueprint.

One house plan, many houses. Each has its own colour and residents.

A class has **data members** (the state) and **member functions** (the behaviour).

## A first class

```cpp
#include <iostream>
#include <string>
using namespace std;

class BankAccount {
private:
    string owner;
    double balance = 0;

public:
    BankAccount(string name) : owner(name) {}

    void deposit(double amount) {
        if (amount > 0) balance += amount;
    }

    bool withdraw(double amount) {
        if (amount <= 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }

    double getBalance() const { return balance; }
};

int main() {
    BankAccount account("Ada");
    account.deposit(100);
    cout << boolalpha << account.withdraw(500) << endl;
    cout << account.getBalance() << endl;
    return 0;
}
```

```text
false
100
```

(A real bank would store money as whole cents, not `double`.)

## public and private

- `public` members can be used by anyone.
- `private` members can be used only by the class itself.

Because `balance` is private, the **only** way to change it is through `deposit` and `withdraw`, which enforce the rules. No other code can set a negative balance.

`const` after a function means it does not change the object.

## Each object has its own state

```cpp
BankAccount a("Ada"), b("Bob");
a.deposit(50);    // b is unaffected
```

## class or struct?

In C++ they are almost the same. Members are private by default in a `class` and public in a `struct`. By convention, use `struct` for plain bundles of data and `class` when there are rules to protect.

## From experience

A good class protects a promise that must always hold, such as "the balance is never negative". This is called an **invariant**. If a class has no invariant and only getters and setters, a simple `struct` may be enough. OOP is a tool, not a goal.

## Common mistakes

- **Forgetting the `;`** after a class.
- **Making all data public.**
- **Confusing the class with an object.**

## Check yourself

1. Write a `Rectangle` class with a function that returns its area.
2. Why is `balance` private?
3. Name the data and behaviour of a `Book` in a library.

## Answers

1. Private data, set once by the constructor:

   ```cpp
   class Rectangle {
       double width, height;
   public:
       Rectangle(double w, double h) : width(w), height(h) {}
       double area() const { return width * height; }
   };
   ```

2. So that it can change only through `deposit` and `withdraw`, which enforce the rules.
3. Data: title, author, whether it is on loan. Behaviour: lend, return, check availability.
