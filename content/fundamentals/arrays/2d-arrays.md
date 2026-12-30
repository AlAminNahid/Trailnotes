---
title: 2D arrays
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **two-dimensional array** is an array whose elements are arrays. Think of it as a table with rows and columns: a mark sheet, a chess board, the pixels of an image.

## Declaring one

```cpp
int grid[3][4] = {
    {1, 2, 3, 4},
    {5, 6, 7, 8},
    {9, 10, 11, 12}
};
```

Three rows, four columns. You reach an element with `grid[row][column]`, both counted from 0. So `grid[1][2]` is `7`.

## Rows and columns

```cpp
#include <iostream>
using namespace std;

int main() {
    const int ROWS = 2, COLS = 3;
    int marks[ROWS][COLS] = {{80, 70, 90}, {60, 75, 85}};

    for (int r = 0; r < ROWS; r++) {
        int total = 0;
        for (int c = 0; c < COLS; c++) {
            total += marks[r][c];
        }
        cout << "Student " << r + 1 << ": " << total << endl;
    }

    for (int c = 0; c < COLS; c++) {
        int total = 0;
        for (int r = 0; r < ROWS; r++) {
            total += marks[r][c];
        }
        cout << total << " ";
    }
    cout << endl;
    return 0;
}
```

```text
Student 1: 240
Student 2: 220
140 145 175 
```

Outer loop over rows gives row totals. Swap the loops and you get column totals.

## How it really sits in memory

Memory is one long line, so C++ stores row after row. This is **row-major order**:

```text
[0][0] [0][1] [0][2] [1][0] [1][1] [1][2]
```

The position of `[r][c]` in that line is `r * COLS + c`. That is why a function receiving a 2D array must know the number of columns:

```cpp
void print(int grid[][4], int rows);
```

## Going deeper: speed

Visiting row by row (the column index changing fastest) reads memory in order, which the processor's **cache** handles very well. Visiting column by column jumps around and can be several times slower on large grids, although it does the same number of steps.

## Modern alternative

```cpp
vector<vector<int>> table(3, vector<int>(4, 0));   // 3 rows, 4 columns of zeros
```

It can be sized while the program runs.

## Common mistakes

- **Swapping row and column indexes.**
- **Using `grid[1,2]`.** Up to C++20 this compiled and meant `grid[2]`, because of the comma operator. Since C++23 it is an error for a built-in array. Write `grid[1][2]`.
- **Looping to the wrong limit** on a non-square grid.

## Check yourself

1. Find the largest value in a grid and its position.
2. Sum the main diagonal of a 3 by 3 grid.
3. Print the transpose: rows become columns.

## Answers

1. Remember the position together with the value:

   ```cpp
   int grid[2][3] = {{4, 9, 2}, {7, 1, 5}};
   int bestRow = 0, bestCol = 0;
   for (int r = 0; r < 2; r++) {
       for (int c = 0; c < 3; c++) {
           if (grid[r][c] > grid[bestRow][bestCol]) {
               bestRow = r;
               bestCol = c;
           }
       }
   }
   cout << grid[bestRow][bestCol] << " at " << bestRow << "," << bestCol << endl;
   ```

2. On the main diagonal, row and column are equal, so one loop is enough: `for (int i = 0; i < 3; i++) sum += grid[i][i];`.
3. Swap the two loops and still read `grid[r][c]`: the outer loop goes over the columns and the inner one over the rows.
