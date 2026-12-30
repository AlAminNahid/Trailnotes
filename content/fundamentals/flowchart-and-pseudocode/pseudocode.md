---
title: Pseudocode
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**Pseudocode** is a description of an algorithm written in structured plain language. It looks a little like code, but it belongs to no programming language and no computer can run it. It lets you concentrate on **logic** without worrying about syntax.

## Why bother

Writing real code makes you think about two things at once: what the solution is, and how to spell it. Pseudocode separates them. Solve the problem first, then translate.

## A consistent style

There is no official standard, so choose one and stay with it.

| Purpose | Keywords |
| --- | --- |
| Input and output | `READ`, `PRINT` |
| Assign a value | `SET x TO ...` or `x = ...` |
| Choose | `IF ... THEN`, `ELSE IF`, `ELSE`, `END IF` |
| Repeat | `WHILE ... DO`, `END WHILE`, `FOR ... TO ...`, `END FOR` |
| Reusable step | `FUNCTION name(...)`, `RETURN`, `END FUNCTION` |

**Indent** whatever belongs inside another line. Indentation is what shows the structure.

## Selection: the larger of two numbers

```text
READ a, b
IF a > b THEN
    SET largest TO a
ELSE
    SET largest TO b
END IF
PRINT largest
```

```cpp
#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    int largest;
    if (a > b) {
        largest = a;
    } else {
        largest = b;
    }
    cout << largest << endl;
    return 0;
}
```

## Repetition: average of some marks

This one has a subtle case. Look for it before reading on.

```text
SET total TO 0
SET count TO 0
READ mark
WHILE mark is not -1 DO
    SET total TO total + mark
    SET count TO count + 1
    READ mark
END WHILE
IF count = 0 THEN
    PRINT "No marks entered"
ELSE
    PRINT total / count
END IF
```

The value `-1` means "I have finished". Such a value is called a **sentinel**. The subtle case is entering `-1` at once: without the `IF`, the program would divide by zero.

```cpp
#include <iostream>
using namespace std;

int main() {
    double total = 0, mark;
    int count = 0;
    while (cin >> mark && mark != -1) {
        total += mark;
        count++;
    }
    if (count == 0) {
        cout << "No marks entered" << endl;
    } else {
        cout << total / count << endl;
    }
    return 0;
}
```

For the input `70 80 90 -1` it prints `80`.

## Pseudocode or flowchart?

| | Flowchart | Pseudocode |
| --- | --- | --- |
| Form | Picture | Text |
| Best for | Seeing branches, explaining to non-programmers | Detailed logic, planning code |
| Easy to edit | No | Yes |

## From experience

Senior developers often write pseudocode as **comments** first, then fill in the code under each line. The plan becomes the documentation. It is also the usual way to discuss a solution in a technical interview: interviewers want to see how you think before how you type.

## Common mistakes

- **Writing C++ and calling it pseudocode.** No semicolons, types or curly brackets.
- **Being vague.** "Process the marks" describes nothing. "Add each mark to total" does.
- **Forgetting `END IF` or `END WHILE`**, or losing the indentation.

## Check yourself

1. Write pseudocode that prints the numbers from 10 down to 1.
2. Write pseudocode that counts how many of five numbers are even.
3. Swap your pseudocode with a friend. Can they follow it without asking you anything?

## Answers

1. One solution:

   ```text
   SET n TO 10
   WHILE n >= 1 DO
       PRINT n
       SET n TO n - 1
   END WHILE
   ```

2. One solution:

   ```text
   SET count TO 0
   FOR i = 1 TO 5
       READ number
       IF number MOD 2 = 0 THEN
           SET count TO count + 1
       END IF
   END FOR
   PRINT count
   ```

3. If your friend has to ask something, that line is too vague. Rewrite it and try again.
