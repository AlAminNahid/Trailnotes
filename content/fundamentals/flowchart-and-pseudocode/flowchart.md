---
title: Flowchart
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A **flowchart** is a diagram of an algorithm. Shapes show the steps and arrows show the order, so the whole logic, including every branch and repetition, can be seen at once.

You draw one to **think** before coding, and to **explain** logic to someone else.

## The standard symbols

| Symbol | Shape | Meaning |
| --- | --- | --- |
| Terminator | Rounded oval | Start or end |
| Input / output | Parallelogram | Read or show data |
| Process | Rectangle | Calculate or assign |
| Decision | Diamond | A yes or no question |
| Flow line | Arrow | What happens next |
| Connector | Small circle | Continues elsewhere in the chart |

In the text drawings below, `( )` is a terminator, `/ /` is input or output, `[ ]` is a process and `< >` is a decision.

## The three building blocks of all logic

Every algorithm, however large, can be built from three patterns. This is one of the most important ideas in programming.

1. **Sequence:** do one step, then the next.
2. **Selection:** choose a path depending on a condition.
3. **Repetition:** go back and repeat while a condition holds.

## Selection: even or odd

```text
          ( Start )
              |
              v
      / Read number n /
              |
              v
      < n % 2 equals 0? >
       |             |
      Yes            No
       |             |
       v             v
 / Print Even /  / Print Odd /
       |             |
       +------+------+
              |
              v
           ( End )
```

`%` gives the remainder after division. The same logic in C++:

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n % 2 == 0) {
        cout << "Even" << endl;
    } else {
        cout << "Odd" << endl;
    }
    return 0;
}
```

## Repetition: add the numbers from 1 to 5

A loop is an arrow that goes **back up**:

```text
        ( Start )
            |
            v
   [ sum = 0, i = 1 ]
            |
            v
      < i <= 5? > <----------+
       |       |             |
      No      Yes            |
       |       v             |
       |  [ sum = sum + i ]  |
       |       v             |
       |  [ i = i + 1 ] -----+
       v
 / Print sum /
       |
       v
    ( End )
```

Trace it with a table. This is called a **dry run**, and it is the best way to find mistakes before writing code:

| Pass | `i` before | `sum` after |
| --- | --- | --- |
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |
| 4 | 4 | 10 |
| 5 | 5 | 15 |

When `i` becomes 6 the answer to the question is "No", and `15` is printed.

## Rules for a good flowchart

- One clear start, and every path reaches an end.
- Every decision has its exits labelled.
- Flow downwards or to the right. Arrows that go up mean a loop.
- One idea per shape, described in plain words rather than in code.
- If it no longer fits on a page, split it into smaller charts.

## From experience

Teams rarely draw flowcharts for every function, because they are slow to keep up to date. They use them where pictures pay off: a payment process, an order moving through states, a tricky set of rules. Learn them well now, and use them when they make something clearer.

## Common mistakes

- **A loop with no way out.** Something inside the loop must eventually change the answer.
- **A decision with only one exit.**
- **Arrows that lead nowhere.**

## Check yourself

1. Draw a chart that prints "Adult" for an age of 18 or more, and "Minor" otherwise.
2. Draw a chart for the largest of three numbers.
3. Draw a chart that keeps asking for a password until it is correct. Where is the loop?

## Answers

1. The shape is the same as the even or odd chart, with another question:

   ```text
   ( Start ) -> / Read age / -> < age >= 18? >
       Yes -> / Print Adult / -> ( End )
       No  -> / Print Minor / -> ( End )
   ```

2. Set `largest = a`. Ask "is b > largest?" and if yes, set `largest = b`. Ask "is c > largest?" and if yes, set `largest = c`. Print `largest`. That is two diamonds, one after the other.
3. Read the password, then ask "is it correct?". "Yes" goes to the end. "No" goes **back up** to reading the password. That upward arrow is the loop.
