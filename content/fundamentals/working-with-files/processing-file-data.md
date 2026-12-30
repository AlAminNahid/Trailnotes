---
title: Processing file data
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Most files are not just text to display. They hold **records**: students, orders, measurements. The usual job is to read lines, turn each into a struct, work with the data, and write a result.

## Think of sorting the post

You take one envelope at a time, read the address, put it on the right pile, and set aside those you cannot read. You do not stop the whole post office for one bad envelope.

## The CSV format

**CSV** means comma-separated values. Each line is a record and commas separate the fields. Every spreadsheet program can export it.

```text
Ada,91
Bob,55
Eve,not-a-number
Alan,78
```

Notice the third line. Real data always contains something like it.

## Splitting a line

Put the line into an `istringstream`, then use `getline` with a separator:

```cpp
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

int main() {
    istringstream line("Ada,91");
    string name, mark;
    getline(line, name, ',');      // read up to the comma
    getline(line, mark);           // read the rest
    cout << name << " / " << mark << endl;
    return 0;
}
```

```text
Ada / 91
```

## The complete pattern

```cpp
#include <fstream>
#include <iostream>
#include <optional>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>
using namespace std;

struct Student { string name; int mark = 0; };

// one line of text -> one student, or nothing if the line is bad
optional<Student> parseLine(const string& text) {
    istringstream line(text);
    Student s;
    string mark;
    if (!getline(line, s.name, ',') || !getline(line, mark)) return nullopt;
    try {
        s.mark = stoi(mark);
    } catch (const exception&) {
        return nullopt;
    }
    return s;
}

int main() {
    ofstream("marks.csv") << "Ada,91\nBob,55\nEve,not-a-number\nAlan,78\n";

    ifstream in("marks.csv");
    if (!in) { cerr << "Cannot open marks.csv" << endl; return 1; }

    vector<Student> students;
    string text;
    int lineNumber = 0;
    while (getline(in, text)) {
        lineNumber++;
        if (auto s = parseLine(text)) students.push_back(*s);
        else cout << "Skipped line " << lineNumber << endl;
    }

    int total = 0;
    for (const Student& s : students) total += s.mark;
    cout << students.size() << " students" << endl;
    if (!students.empty()) {
        cout << "Average " << static_cast<double>(total) / students.size() << endl;
    }
    return 0;
}
```

```text
Skipped line 3
3 students
Average 74.6667
```

Look at the shape rather than the details:

1. **Read** each line.
2. **Parse** it in its own function, which can be tested without any file.
3. **Report** bad lines and carry on.
4. **Calculate** using clean data only.

## Going deeper: limits of this approach

- **Commas inside a field.** Real CSV allows `"Lovelace, Ada",91` with quotes. Splitting at every comma breaks it, so for serious work use a CSV library.
- **Partly numeric text.** `stoi("12abc")` returns 12 and does not complain. When that matters, check how many characters were used.
- **Windows line endings.** A file made on Windows may leave a hidden `\r` at the end of each line when read on Linux or macOS.
- **Very large files.** Read one line at a time, as here. Do not load a file of several gigabytes into memory.

For structured data with several levels, programs use formats such as **JSON**. C++ has no JSON support in the standard library, so projects add one.

## From experience

Say **which line** was wrong and why. "Skipped line 3" lets someone fix the file in seconds. "Invalid data" starts an investigation. And never change the original input file: write results to a new one.

## Common mistakes

- **Trusting that every line is well formed.**
- **Mixing reading, parsing and calculating** in one long loop.
- **Dividing by the number of records** without checking for zero.
- **Forgetting a header line** such as `name,mark`. Read it once before the loop.

## Check yourself

1. Why is `parseLine` a separate function?
2. How would you skip a header line?
3. Write the students with a mark of 60 or more to `passed.csv`.

## Answers

1. It does one job and can be tested with a plain string, without a file.
2. Call `getline(in, text);` once before the loop starts.
3. Loop over the vector and write the matching ones:

   ```cpp
   struct Student { string name; int mark = 0; };

   void writePassed(const vector<Student>& students) {
       ofstream out("passed.csv");
       for (const Student& s : students) {
           if (s.mark >= 60) out << s.name << "," << s.mark << "\n";
       }
   }
   ```
