---
title: Copy and move
reviewed: 2026-12-30
reviewEveryMonths: 12
---

When you write `b = a`, should `b` get its own duplicate, or take over what `a` has? The first is a **copy**, the second is a **move**. Knowing the difference explains many bugs and much of the speed of modern C++.

## Think of a document

To share a report, you can **photocopy** it: slow, but now there are two. Or you can **hand over** the original: instant, but you no longer have it.

## Copying is automatic

If you write nothing, C++ copies an object member by member. For members such as `int`, `string` and `vector` this is exactly right:

```cpp
#include <iostream>
#include <string>
using namespace std;

struct Player {
    string name;
    int score = 0;
};

int main() {
    Player a{"Ada", 10};
    Player b = a;        // copy
    b.score = 99;
    cout << a.score << " " << b.score << endl;
    return 0;
}
```

```text
10 99
```

## When the automatic copy is wrong

If a class owns memory through a **raw pointer**, copying the member copies only the **address**. Both objects then point to the same memory, and both destructors delete it. That is a **shallow copy**, and it ends in a crash.

The class needs a **deep copy**, which duplicates the data:

```cpp
#include <iostream>
#include <utility>
using namespace std;

class Buffer {
    int size;
    int* data;
public:
    explicit Buffer(int n) : size(n), data(new int[n]{}) {}
    ~Buffer() { delete[] data; }

    // copy constructor: build a new object from an existing one
    Buffer(const Buffer& other) : size(other.size), data(new int[other.size]) {
        for (int i = 0; i < size; i++) data[i] = other.data[i];
    }

    // assignment: "other" is already a copy, so swap with it
    Buffer& operator=(Buffer other) {
        swap(size, other.size);
        swap(data, other.data);
        return *this;
    }

    void set(int i, int value) { data[i] = value; }
    int get(int i) const { return data[i]; }
};

int main() {
    Buffer a(3);
    a.set(0, 7);
    Buffer b = a;         // copy constructor
    b.set(0, 100);
    cout << a.get(0) << " " << b.get(0) << endl;

    a = b;                // assignment
    cout << a.get(0) << endl;
    return 0;
}
```

```text
7 100
100
```

In the assignment, `other` is a full copy. After the swap it holds our **old** memory and releases it when the function ends. This neat pattern is called **copy and swap**.

## Moving

Copying a million elements is wasteful if the original is about to disappear anyway. A **move** takes over its memory instead:

```cpp
#include <iostream>
#include <vector>
#include <utility>
using namespace std;

int main() {
    vector<int> a = {1, 2, 3};
    vector<int> b = std::move(a);      // b takes over a's memory
    cout << b.size() << " " << a.size() << endl;
    return 0;
}
```

```text
3 0
```

`std::move` moves nothing by itself. It only marks `a` as "you may take from this". Afterwards `a` is still a valid object, but do not count on what it contains. Give it a new value before using it again.

You often get moves for free: returning a local `vector` from a function does not copy it.

## Types that can only move

A `unique_ptr` has exactly one owner, so it cannot be copied, only handed over:

```cpp
#include <iostream>
#include <memory>
#include <utility>
using namespace std;

int main() {
    unique_ptr<int> first = make_unique<int>(42);
    // unique_ptr<int> second = first;          // error: cannot copy
    unique_ptr<int> second = std::move(first);  // ownership handed over
    cout << *second << " " << boolalpha << (first == nullptr) << endl;
    return 0;
}
```

```text
42 true
```

## Going deeper: the rules of zero and five

There are five special functions: the destructor, copy constructor, copy assignment, move constructor and move assignment.

- **Rule of zero:** use members that manage themselves (`string`, `vector`, `unique_ptr`) and write **none** of the five. This is the goal.
- **Rule of five:** if you must write one, think about all five.

A move constructor takes `Buffer&& other`, steals its pointer, and leaves `other.data` as `nullptr` so that nothing is deleted twice. To forbid copying, write `Buffer(const Buffer&) = delete;`.

## From experience

In years of ordinary application code, you may never write a copy constructor. You will still read them, and you must recognise a class that **needs** one: a raw owning pointer plus a destructor is the warning sign. The best fix is usually to replace the pointer with a `vector`.

## Common mistakes

- **A destructor with `delete` and no copy operations.** It leads to a double delete.
- **Using an object after moving from it.**
- **Writing `return std::move(result);`** for a local variable. It is unnecessary and can prevent a better optimization.

## Check yourself

1. What is the difference between a shallow copy and a deep copy?
2. How could you rewrite `Buffer` so that it needs no special functions?
3. After `string b = std::move(a);`, may you still use `a`?

## Answers

1. A shallow copy duplicates only the pointer, so both objects share the data. A deep copy duplicates the data itself.
2. Store a `vector<int> data;` instead of the size and raw pointer. The vector copies, moves and cleans up correctly.
3. You may give it a new value or destroy it. Do not rely on its old contents.
