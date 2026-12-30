---
title: "Project: marks report"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A teacher types the marks of a class. The program prints a report with statistics and a simple chart. It brings together vectors, loops and functions, and it is close to what real reporting programs do.

## What it does

```text
Enter marks from 0 to 100, then -1 to finish:
90 72 38 85 55 -1

Students: 5
Average:  68
Highest:  90
Lowest:   38
Passed:   4

 0-39  *
40-59  *
60-79  *
80-100 **
```

## What you practise

`vector`, passing by `const` reference, counting, finding the largest and smallest, and a **frequency array**.

## Plan first

1. **Input:** read marks until `-1`, and refuse those outside 0 to 100.
2. **Process:** one function for each statistic.
3. **Output:** the summary, then the chart.

**Cases to test:** no marks at all, one mark, the boundaries 39, 40, 59, 60, 79 and 80, and an invalid mark such as 150.

"No marks at all" is the important one. Without a check, the average divides by zero.

## Hints

- For the chart, keep four counters in a small vector: `vector<int> bands(4)`.
- `string(3, '*')` creates the text `***`.

## One solution

```cpp
#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

vector<int> readMarks() {
    vector<int> marks;
    int mark = 0;
    while (cin >> mark && mark != -1) {
        if (mark < 0 || mark > 100) {
            cout << "Ignored: " << mark << "\n";
            continue;
        }
        marks.push_back(mark);
    }
    return marks;
}

double average(const vector<int>& marks) {
    if (marks.empty()) return 0;
    double sum = 0;
    for (int m : marks) sum += m;
    return sum / marks.size();
}

int countPassed(const vector<int>& marks) {
    int passed = 0;
    for (int m : marks) {
        if (m >= 40) passed++;
    }
    return passed;
}

int bandOf(int mark) {
    if (mark < 40) return 0;
    if (mark < 60) return 1;
    if (mark < 80) return 2;
    return 3;
}

void printChart(const vector<int>& marks) {
    const vector<string> labels = {" 0-39 ", "40-59 ", "60-79 ", "80-100"};
    vector<int> bands(labels.size());
    for (int m : marks) bands[bandOf(m)]++;
    for (size_t i = 0; i < labels.size(); i++) {
        cout << labels[i] << " " << string(bands[i], '*') << "\n";
    }
}

int main() {
    cout << "Enter marks from 0 to 100, then -1 to finish:" << endl;
    const vector<int> marks = readMarks();
    if (marks.empty()) {
        cout << "No marks entered." << endl;
        return 0;
    }

    cout << "\nStudents: " << marks.size()
         << "\nAverage:  " << average(marks)
         << "\nHighest:  " << *max_element(marks.begin(), marks.end())
         << "\nLowest:   " << *min_element(marks.begin(), marks.end())
         << "\nPassed:   " << countPassed(marks) << "\n\n";
    printChart(marks);
    return 0;
}
```

`max_element` and `min_element` come from `<algorithm>` and return a position, so `*` gets the value. Writing those two loops yourself is good practice.

## Look at it again

- `readMarks` is the only function that knows about the keyboard. The others work with marks from anywhere.
- `bandOf` holds the boundaries in one place, and is easy to test.

## Make it better

1. Show the **median**: sort a copy and take the middle value, or the average of the two middle ones.
2. Store a name with each mark. A `struct`, from the group on structs and enums, is the right tool.
3. Print the three best marks.
