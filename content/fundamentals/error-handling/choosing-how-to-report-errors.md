---
title: Choosing how to report errors
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Things go wrong: files are missing, users type letters, networks fail. A function has several ways to tell its caller. Good programmers choose on purpose and stay consistent.

## Think of a shop assistant

You ask for a book. "Sorry, we have none" is an ordinary answer. "The building is on fire" is not. A function also needs a calm way to say no, and a loud way for real emergencies.

## Four tools

| Tool | Best for |
| --- | --- |
| Return `bool` | Simple success or failure |
| Return `optional<T>` | A value that may be absent, where absence is normal |
| Throw an exception | A failure the function cannot deal with, and callers must not ignore |
| `assert` | A mistake by the programmer, which should never happen |

## optional: maybe a value

A search may find nothing. Older code returned a special number such as `-1`, which callers forget to check. `std::optional` (C++17) states it in the type:

```cpp
#include <iostream>
#include <optional>
#include <string>
#include <vector>
using namespace std;

optional<int> findPosition(const vector<string>& names, const string& wanted) {
    for (int i = 0; i < static_cast<int>(names.size()); i++) {
        if (names[i] == wanted) return i;
    }
    return nullopt;                     // no value
}

int main() {
    vector<string> names = {"Ada", "Alan", "Grace"};

    optional<int> place = findPosition(names, "Alan");
    if (place) {
        cout << "Found at " << *place << endl;
    }
    cout << findPosition(names, "Bob").value_or(-1) << endl;
    return 0;
}
```

```text
Found at 1
-1
```

Test it as if it were a `bool`, read the value with `*`, or give a fallback with `value_or`.

## Handling bad input from a person

Mistakes by users are expected, so do not throw. Ask again. When `cin` fails, it stays in a failed state until you repair it:

```cpp
#include <iostream>
#include <limits>
using namespace std;

int readNumber(int low, int high) {
    int n = 0;
    while (true) {
        cout << "Number from " << low << " to " << high << ": ";
        if (cin >> n && n >= low && n <= high) return n;
        if (cin.eof()) return low;                          // no more input
        cin.clear();                                        // leave the failed state
        cin.ignore(numeric_limits<streamsize>::max(), '\n'); // drop the bad line
        cout << "Please try again." << endl;
    }
}

int main() {
    int n = readNumber(1, 10);
    cout << "You chose " << n << endl;
    return 0;
}
```

Remember the pair: `clear()` repairs the stream and `ignore()` throws away the bad text. Forget either one and the loop never ends.

## How to decide

1. **Is it a bug in the code?** Use `assert`, then fix the bug.
2. **Is "nothing" a normal answer?** Return an `optional`.
3. **Can a person correct it right now?** Ask again.
4. **Is the function unable to do its job?** Throw.

## Going deeper: the reason as well

`optional` says that there is no value, but not **why**. C++23 adds `std::expected<T, E>`, which holds either a result or an error description. Languages such as Rust and Go have made this style popular, and some C++ teams prefer it to exceptions.

## From experience

Check input at the **edges** of the program, where it enters from a user, a file or a network. Once it is known to be good, the code inside can stay simple. Checking everything everywhere hides the real logic.

## Common mistakes

- **Returning a special value such as `-1` or `0`** that could also be a real answer.
- **Reading `*place` without checking.** If the optional is empty, this is undefined behaviour.
- **Ignoring a returned `bool`.** Mark such functions `[[nodiscard]]` and the compiler warns callers who do.
- **Mixing styles** in one program without a rule.

## Check yourself

1. Which tool fits "find the first even number in a list"?
2. Which tool fits "load the settings file the program cannot work without"?
3. Why are both `clear()` and `ignore()` needed after bad input?

## Answers

1. `optional<int>`. Having no even number is a normal result.
2. An exception. The program cannot continue as planned, and the caller must not miss it.
3. `clear()` removes the failed state so that reading works again. `ignore()` removes the bad text, which would otherwise fail again at once.
