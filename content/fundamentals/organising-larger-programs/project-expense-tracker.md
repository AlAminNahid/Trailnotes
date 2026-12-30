---
title: "Project: expense tracker"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

This is the final project of the roadmap. You build a small but complete command-line application: it saves its data, survives bad input, is divided into files and has tests. It is the kind of project you can show to others.

## What it does

```text
Commands: add <amount> <category> <note>, total, quit
add 250 food Lunch with Ada
Added.
add 1200 travel Train ticket
Added.
add abc food Oops
Sorry: the amount must be a whole number above zero
total
food: 250
travel: 1200
All: 1450
quit
```

The expenses are stored in `expenses.csv`, so they are still there next time.

## What you practise

Structs, classes, `vector`, `map`, exceptions, `optional`, files, header files, namespaces and testing. In short, everything.

## Plan first

Three parts, each with one subject:

| File | Responsibility |
| --- | --- |
| `expense.h`, `expense.cpp` | One expense: turn it into a line of text and back |
| `tracker.h`, `tracker.cpp` | The list: add, total, load, save |
| `main.cpp` | Talk to the user |

The direction is `main --> tracker --> expense`. Only `main.cpp` uses `cin` and `cout`, so the other parts can be tested without a keyboard.

**Two decisions to make first:**

- **Money** is stored as a whole number, so there are no rounding errors.
- **A bad line in the file** is skipped and counted. One damaged line must not lose all the others.

## The code

**expense.h**

```cpp
#pragma once
#include <optional>
#include <string>

namespace tracker {

struct Expense {
    int amount = 0;               // whole units, always above zero
    std::string category;         // one word
    std::string note;
};

// Reads a whole number above zero, or returns nothing
std::optional<int> parseAmount(const std::string& text);

std::string toLine(const Expense& e);
std::optional<Expense> fromLine(const std::string& line);

}
```

**expense.cpp**

```cpp
#include "expense.h"
#include <sstream>
#include <stdexcept>

namespace tracker {

std::optional<int> parseAmount(const std::string& text) {
    try {
        std::size_t used = 0;
        int value = std::stoi(text, &used);
        if (used != text.size() || value <= 0) return std::nullopt;
        return value;
    } catch (const std::exception&) {   // not a number, or too large
        return std::nullopt;
    }
}

std::string toLine(const Expense& e) {
    return std::to_string(e.amount) + "," + e.category + "," + e.note;
}

std::optional<Expense> fromLine(const std::string& line) {
    std::istringstream in(line);
    std::string amountText;
    Expense e;
    if (!std::getline(in, amountText, ',')) return std::nullopt;
    if (!std::getline(in, e.category, ',') || e.category.empty()) return std::nullopt;
    std::getline(in, e.note);           // the rest; it may be empty

    std::optional<int> amount = parseAmount(amountText);
    if (!amount) return std::nullopt;
    e.amount = *amount;
    return e;
}

}
```

`stoi` reports through its second parameter how many characters it used. That is how `12abc` is refused.

**tracker.h**

```cpp
#pragma once
#include <map>
#include <string>
#include <vector>
#include "expense.h"

namespace tracker {

class Tracker {
    std::vector<Expense> expenses;
public:
    void add(const Expense& e);                     // throws invalid_argument
    long long total() const;
    std::map<std::string, long long> totalByCategory() const;

    int load(const std::string& path);              // returns the lines skipped
    void save(const std::string& path) const;       // throws runtime_error
};

}
```

**tracker.cpp**

```cpp
#include "tracker.h"
#include <fstream>
#include <stdexcept>

namespace tracker {

void Tracker::add(const Expense& e) {
    if (e.amount <= 0) {
        throw std::invalid_argument("the amount must be a whole number above zero");
    }
    if (e.category.empty() || e.category.find(',') != std::string::npos) {
        throw std::invalid_argument("the category must be one word without a comma");
    }
    expenses.push_back(e);
}

long long Tracker::total() const {
    long long sum = 0;
    for (const Expense& e : expenses) sum += e.amount;
    return sum;
}

std::map<std::string, long long> Tracker::totalByCategory() const {
    std::map<std::string, long long> result;
    for (const Expense& e : expenses) result[e.category] += e.amount;
    return result;
}

int Tracker::load(const std::string& path) {
    std::ifstream in(path);
    if (!in) return 0;                  // no file yet: a normal first run
    int skipped = 0;
    std::string line;
    while (std::getline(in, line)) {
        if (auto e = fromLine(line)) expenses.push_back(*e);
        else skipped++;
    }
    return skipped;
}

void Tracker::save(const std::string& path) const {
    std::ofstream out(path);
    for (const Expense& e : expenses) out << toLine(e) << "\n";
    out.flush();                        // write now, so a failure is noticed
    if (!out) throw std::runtime_error("cannot save to " + path);
}

}
```

**main.cpp**

```cpp
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include "tracker.h"

namespace {

const std::string FILE_NAME = "expenses.csv";

void addCommand(tracker::Tracker& t, std::istringstream& in) {
    std::string amountText;
    tracker::Expense e;
    in >> amountText >> e.category;
    std::getline(in >> std::ws, e.note);

    // 0 is refused by add(), which supplies the message
    e.amount = tracker::parseAmount(amountText).value_or(0);
    t.add(e);
    t.save(FILE_NAME);
    std::cout << "Added.\n";
}

void totalCommand(const tracker::Tracker& t) {
    for (const auto& [category, sum] : t.totalByCategory()) {
        std::cout << category << ": " << sum << "\n";
    }
    std::cout << "All: " << t.total() << "\n";
}

}

int main() {
    tracker::Tracker t;
    int skipped = t.load(FILE_NAME);
    if (skipped > 0) std::cout << "Skipped damaged lines: " << skipped << "\n";
    std::cout << "Commands: add <amount> <category> <note>, total, quit\n";

    std::string line;
    while (std::getline(std::cin, line)) {
        std::istringstream in(line);
        std::string command;
        in >> command;
        try {
            if (command == "quit") break;
            else if (command == "add") addCommand(t, in);
            else if (command == "total") totalCommand(t);
            else if (!command.empty()) std::cout << "Unknown command\n";
        } catch (const std::exception& e) {
            std::cout << "Sorry: " << e.what() << "\n";
        }
    }
    return 0;
}
```

Build and run:

```bash
g++ -std=c++20 -Wall -Wextra main.cpp tracker.cpp expense.cpp -o expenses
./expenses
```

## The tests

**tests.cpp** has its own `main`, so it is built as a separate program:

```cpp
#include <cassert>
#include <iostream>
#include <stdexcept>
#include "tracker.h"
using namespace tracker;

int main() {
    assert(parseAmount("250") == 250);
    assert(!parseAmount("abc"));
    assert(!parseAmount("12abc"));
    assert(!parseAmount("0"));
    assert(!parseAmount("99999999999"));

    auto e = fromLine("250,food,Lunch, with Ada");
    assert(e && e->note == "Lunch, with Ada");      // commas in a note survive
    assert(!fromLine("damaged"));

    Tracker t;
    t.add({250, "food", ""});
    t.add({100, "food", ""});
    t.add({1200, "travel", ""});
    assert(t.total() == 1550);
    assert(t.totalByCategory()["food"] == 350);

    bool refused = false;
    try { t.add({-5, "food", ""}); } catch (const std::invalid_argument&) { refused = true; }
    assert(refused);
    assert(t.total() == 1550);                      // nothing was added

    std::cout << "All tests passed" << std::endl;
    return 0;
}
```

```bash
g++ -std=c++20 -Wall -Wextra tests.cpp tracker.cpp expense.cpp -o tests
./tests
```

## Look at it again

- **Every tool has a reason.** `optional` for "this text may not be a number", an exception for "I refuse to add this", and a count for damaged lines.
- **`main` catches in one place.** A single `catch` deals with every command.
- **Saving happens after each change**, so a crash loses nothing that was confirmed.

Two weaknesses remain. `save` writes directly over the only copy; the note on writing and reading files describes the safer way. And a damaged line that was skipped while loading is gone after the next save, so a careful version would keep a copy of the original file first.

## Make it better

1. Write to a temporary file, then use `std::filesystem::rename` to replace the old one.
2. Add a `list` command, and `delete <number>`.
3. Add a date to each expense, and totals per month. What happens to old files without a date?
4. Write a `CMakeLists.txt` that builds both the program and the tests.
5. Put it on GitHub with a README that explains how to build and use it.

## What comes next

You have now met every idea in Programming Fundamentals and combined them in one program. Continue with the **Data Structures and Algorithms** roadmap to learn how to organise data and make programs fast.
