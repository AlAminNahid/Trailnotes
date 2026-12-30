---
title: Writing and reading files
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Variables disappear when a program ends. A **file** stays on the disk. Saving to a file and reading it back is how a program remembers things until next time.

## Think of a notebook

What you hold in your head is gone tomorrow. What you write in a notebook is there when you open it again. You open it, write or read, and close it.

## Three types from `<fstream>`

| Type | Direction |
| --- | --- |
| `ofstream` | Output: the program **writes** to the file |
| `ifstream` | Input: the program **reads** from the file |
| `fstream` | Both |

You already know how to use them, because they work like `cout` and `cin`.

## Write, then read

```cpp
#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int main() {
    ofstream out("notes.txt");          // creates or replaces the file
    if (!out) {
        cerr << "Cannot write notes.txt" << endl;
        return 1;
    }
    out << "Buy milk" << "\n";
    out << "Call Ada" << "\n";
    out.close();                        // finish writing before reading

    ifstream in("notes.txt");
    if (!in) {
        cerr << "Cannot open notes.txt" << endl;
        return 1;
    }
    string line;
    int number = 1;
    while (getline(in, line)) {
        cout << number << ". " << line << endl;
        number++;
    }
    return 0;
}
```

```text
1. Buy milk
2. Call Ada
```

`while (getline(in, line))` is the pattern to remember. It reads a line **and** checks that this worked, so it stops by itself at the end of the file.

## Always check that it opened

A file may be missing, in another folder or protected. Without the check, every read quietly fails and the program seems to do nothing. `if (!in)` takes one line and saves hours.

## Adding to the end

Opening an `ofstream` **erases** what was there. To keep it, open in append mode:

```cpp
ofstream log("log.txt", ios::app);
log << "Program started" << "\n";
```

## Reading words and numbers

`>>` skips spaces and new lines, exactly as with `cin`:

```cpp
#include <iostream>
#include <fstream>
using namespace std;

int main() {
    {
        ofstream out("numbers.txt");
        out << "10 20\n30\n";
    }                                   // out is closed here

    ifstream in("numbers.txt");
    int n, sum = 0;
    while (in >> n) sum += n;
    cout << sum << endl;
    return 0;
}
```

```text
60
```

The file closes when its variable is destroyed. This is RAII at work, and it is why you rarely need to call `close()`. The first example did, because the same file was opened again straight away.

## Where is my file?

A name such as `notes.txt` is looked for in the **working directory**, the folder the program was started from. That is not always the folder with your source code, especially when you start from an editor. It is the most common reason for "file not found".

## Going deeper: the filesystem library

`<filesystem>` (C++17) works with files as a whole:

```cpp
#include <iostream>
#include <filesystem>
#include <fstream>
using namespace std;

int main() {
    ofstream("sample.txt") << "hello";
    cout << boolalpha << filesystem::exists("sample.txt") << endl;
    cout << filesystem::file_size("sample.txt") << endl;
    filesystem::remove("sample.txt");
    cout << filesystem::exists("sample.txt") << endl;
    return 0;
}
```

```text
true
5
false
```

`filesystem::current_path()` shows the working directory, which helps with the problem above.

## From experience

Never overwrite the only copy of important data directly. Write to a temporary file first, then rename it over the old one. If the program or the power fails halfway, the original is still intact.

## Common mistakes

- **Using `while (!in.eof())`.** The end is noticed only after a read has failed, so the last line is often handled twice. Put the read itself in the condition.
- **Not checking that the file opened.**
- **Opening for writing and losing the old contents.** Use `ios::app` to add.
- **Single backslashes in Windows paths.** `"C:\new"` contains `\n`. Write `"C:/new"`.

## Check yourself

1. Which type do you use to read a file?
2. What happens to existing content when you open a file with `ofstream`?
3. Count the lines of a file.

## Answers

1. `ifstream`.
2. It is erased, unless you open the file with `ios::app`.
3. Read until `getline` fails:

   ```cpp
   int countLines(const string& path) {
       ifstream in(path);
       string line;
       int count = 0;
       while (getline(in, line)) count++;
       return count;
   }
   ```
