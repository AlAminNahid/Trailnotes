---
title: 1D arrays
reviewed: 2026-12-30
reviewEveryMonths: 12
---

An **array** is a fixed number of values of the **same type**, stored side by side in memory under one name. Each value is reached by its position, called the **index**.

Without arrays, storing 100 marks would need 100 variables. With one, a loop handles them all.

## The picture

```text
int marks[5] = {70, 85, 90, 60, 75};

index:      0    1    2    3    4
value:    [ 70 | 85 | 90 | 60 | 75 ]
address:  1000 1004 1008 1012 1016     (example numbers)
```

Indexes start at **0**, so the last one is `size - 1`.

## Why access is instant

The elements are contiguous and equal in size, so the computer can calculate where any element is:

`address of marks[i] = start + i × size of one element`

Reading element 0 or element one million costs the same. This is called **constant time**, and it is the array's great strength.

## Declaring and filling

```cpp
int a[5] = {1, 2, 3, 4, 5};
int b[5] = {1, 2};          // the rest become 0
int c[5] = {};              // all zeros
int d[] = {4, 5, 6};        // size 3, counted for you
int e[5];                   // local array: unpredictable values
```

## Working through an array

```cpp
#include <iostream>
using namespace std;

int main() {
    const int SIZE = 5;
    int marks[SIZE] = {70, 85, 90, 60, 75};

    int sum = 0, highest = marks[0];
    for (int i = 0; i < SIZE; i++) {
        sum += marks[i];
        if (marks[i] > highest) highest = marks[i];
    }
    cout << "Sum " << sum << endl;
    cout << "Average " << static_cast<double>(sum) / SIZE << endl;
    cout << "Highest " << highest << endl;
    return 0;
}
```

```text
Sum 380
Average 76
Highest 90
```

## No safety net

C++ does **not** check array bounds. `marks[5]` or `marks[-1]` reads or overwrites memory that is not yours. It is undefined behaviour: perhaps a crash, perhaps silently corrupted data. Many serious security flaws are exactly this.

## The limits

- The size is fixed once created, and for a normal array it must be known at compile time.
- You cannot assign one array to another with `=`.
- Inserting or removing in the middle means shifting elements.

## Going deeper: what modern C++ uses

```cpp
#include <iostream>
#include <vector>
#include <array>
using namespace std;

int main() {
    array<int, 3> fixed = {1, 2, 3};    // fixed size that knows its length
    vector<int> grow = {1, 2, 3};       // size can change
    grow.push_back(4);
    cout << fixed.size() << " " << grow.size() << endl;
    return 0;
}
```

```text
3 4
```

Use `std::vector` as your default in real programs. Learn plain arrays first, because everything else is built on the same idea.

## Common mistakes

- **Using `<=` in the loop** and going one past the end.
- **Reading an array you never filled.**
- **Using `sizeof` to get the length inside a function** that received the array.

## Check yourself

1. Print an array in reverse.
2. Count the even numbers in it.
3. Reverse the array in place by swapping from both ends.

## Answers

1. For an array of `SIZE` elements: `for (int i = SIZE - 1; i >= 0; i--) cout << a[i] << " ";`. It must start at `SIZE - 1`.
2. Count inside the loop:

   ```cpp
   int a[] = {4, 7, 10, 3};
   int evens = 0;
   for (int n : a) {
       if (n % 2 == 0) evens++;
   }
   cout << evens << endl;   // 2
   ```

3. Two positions move towards each other:

   ```cpp
   void reverseArray(int a[], int size) {
       for (int left = 0, right = size - 1; left < right; left++, right--) {
           int temp = a[left];
           a[left] = a[right];
           a[right] = temp;
       }
   }
   ```
