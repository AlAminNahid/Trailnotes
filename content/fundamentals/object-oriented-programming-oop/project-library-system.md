---
title: "Project: library system"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Design a small library in which members borrow and return books. The code is short. The real exercise is deciding **which class is responsible for what**.

## What it does

- Add books and members.
- Lend a book, unless it is already on loan or the member has reached the limit.
- Return a book.
- List what is available.

## What you practise

Classes, private data, invariants, constructors, `const` functions, `enum class` for results, and composition.

## Plan first: who owns which rule?

| Class | Knows | Protects this rule |
| --- | --- | --- |
| `Book` | Title, and who has it | A book on loan cannot be lent again |
| `Member` | Name, number of books | Nobody holds more than 2 books |
| `Library` | All books and members | A loan changes both sides, or neither |

The third rule is the interesting one. If the book is marked as lent but the member's count is not increased, the data contradicts itself. So one function must do both, **after** all checks have passed.

**Cases to test:** a normal loan, a book already on loan, a member at the limit, an unknown title, and returning a book that was not lent.

## One solution

```cpp
#include <iostream>
#include <string>
#include <vector>
using namespace std;

enum class Result { Ok, NoSuchBook, NoSuchMember, AlreadyLent, LimitReached, NotLent };

string toText(Result r) {
    switch (r) {
        case Result::Ok:           return "done";
        case Result::NoSuchBook:   return "no such book";
        case Result::NoSuchMember: return "no such member";
        case Result::AlreadyLent:  return "already on loan";
        case Result::LimitReached: return "loan limit reached";
        case Result::NotLent:      return "it was not on loan";
    }
    return "unknown";
}

class Book {
    string title;
    string borrower;                 // empty means available
public:
    explicit Book(const string& t) : title(t) {}
    const string& getTitle() const { return title; }
    const string& getBorrower() const { return borrower; }
    bool isAvailable() const { return borrower.empty(); }
    void lendTo(const string& name) { borrower = name; }
    void takeBack() { borrower.clear(); }
};

class Member {
    static constexpr int LIMIT = 2;
    string name;
    int loans = 0;
public:
    explicit Member(const string& n) : name(n) {}
    const string& getName() const { return name; }
    bool canBorrow() const { return loans < LIMIT; }
    void addLoan() { loans++; }
    void removeLoan() { if (loans > 0) loans--; }
};

class Library {
    vector<Book> books;              // composition: the library owns them
    vector<Member> members;

    Book* findBook(const string& title) {
        for (Book& b : books) if (b.getTitle() == title) return &b;
        return nullptr;
    }
    Member* findMember(const string& name) {
        for (Member& m : members) if (m.getName() == name) return &m;
        return nullptr;
    }

public:
    void addBook(const string& title) { books.push_back(Book(title)); }
    void addMember(const string& name) { members.push_back(Member(name)); }

    Result lend(const string& title, const string& name) {
        Book* book = findBook(title);
        Member* member = findMember(name);
        if (book == nullptr) return Result::NoSuchBook;
        if (member == nullptr) return Result::NoSuchMember;
        if (!book->isAvailable()) return Result::AlreadyLent;
        if (!member->canBorrow()) return Result::LimitReached;

        book->lendTo(name);          // all checks passed: change both sides
        member->addLoan();
        return Result::Ok;
    }

    Result giveBack(const string& title) {
        Book* book = findBook(title);
        if (book == nullptr) return Result::NoSuchBook;
        if (book->isAvailable()) return Result::NotLent;

        Member* member = findMember(book->getBorrower());
        if (member != nullptr) member->removeLoan();
        book->takeBack();
        return Result::Ok;
    }

    void printAvailable() const {
        cout << "Available:";
        for (const Book& b : books) if (b.isAvailable()) cout << " [" << b.getTitle() << "]";
        cout << endl;
    }
};

int main() {
    Library library;
    library.addBook("Dune");
    library.addBook("Emma");
    library.addBook("Ulysses");
    library.addMember("Ada");
    library.addMember("Bob");

    cout << "Ada takes Dune: " << toText(library.lend("Dune", "Ada")) << endl;
    cout << "Bob takes Dune: " << toText(library.lend("Dune", "Bob")) << endl;
    cout << "Ada takes Emma: " << toText(library.lend("Emma", "Ada")) << endl;
    cout << "Ada takes Ulysses: " << toText(library.lend("Ulysses", "Ada")) << endl;
    library.printAvailable();

    cout << "Dune comes back: " << toText(library.giveBack("Dune")) << endl;
    cout << "Bob takes Dune: " << toText(library.lend("Dune", "Bob")) << endl;
    library.printAvailable();
    return 0;
}
```

```text
Ada takes Dune: done
Bob takes Dune: already on loan
Ada takes Emma: done
Ada takes Ulysses: loan limit reached
Available: [Ulysses]
Dune comes back: done
Bob takes Dune: done
Available: [Ulysses]
```

## Look at it again

- **No inheritance**, because nothing here "is a" special kind of something else. That is normal.
- `lend` returns a `Result`, not a `bool`, so the caller can explain **why** it failed. It does not print anything itself.
- `findBook` returns a pointer because "not found" is possible. The pointer is used at once and never stored. Adding a book could move the vector's elements and leave a stored pointer dangling.
- Titles and names act as identifiers here. In a real library two copies share a title, so each book would need its own number.

## Make it better

1. Give each book a unique ID with a static counter.
2. Add a `Magazine` that can be read but not borrowed. Is inheritance the right choice, or would a simple property do?
3. Replace the search loops with a `map` once you have learned it.
4. Write tests with `assert` for every value of `Result`.
