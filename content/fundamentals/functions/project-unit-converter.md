---
title: "Project: unit converter"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A program with a menu and several conversions. The goal is to divide the work into small functions, each with one job, so that `main` reads like a summary.

## What it does

```text
1. Kilometres to miles
2. Celsius to Fahrenheit
3. Kilograms to pounds
0. Quit
Choose: 2
Value: 100
100 C = 212 F

1. Kilometres to miles
...
```

## What you practise

Functions, parameters, return values, a menu loop and `switch`.

## Plan first

Separate three kinds of function:

| Kind | Example | Reads or prints? |
| --- | --- | --- |
| Calculation | `kmToMiles(double km)` | Neither |
| Input | `readNumber(...)` | Both |
| Output | `showMenu()` | Prints |

The calculations are **pure**: the same input always gives the same answer. That makes them easy to test and reuse.

**Known values for testing:** 0 C is 32 F, 100 C is 212 F, -40 is the same in both, and 10 km is about 6.21 miles.

## One solution

```cpp
#include <iostream>
#include <string>
using namespace std;

// Calculations: no input, no output
double kmToMiles(double km) { return km * 0.621371; }
double celsiusToFahrenheit(double c) { return c * 9 / 5 + 32; }
double kgToPounds(double kg) { return kg * 2.20462; }

void showMenu() {
    cout << "1. Kilometres to miles\n"
         << "2. Celsius to Fahrenheit\n"
         << "3. Kilograms to pounds\n"
         << "0. Quit\n";
}

// Returns false when no number could be read
bool readNumber(const string& prompt, double& value) {
    cout << prompt;
    return static_cast<bool>(cin >> value);
}

void showResult(double from, const string& fromUnit,
                double to, const string& toUnit) {
    cout << from << " " << fromUnit << " = " << to << " " << toUnit << "\n\n";
}

int main() {
    while (true) {
        showMenu();
        double choice = 0, value = 0;
        if (!readNumber("Choose: ", choice) || choice == 0) break;
        if (choice != 1 && choice != 2 && choice != 3) {
            cout << "Please choose from the menu.\n\n";
            continue;
        }
        if (!readNumber("Value: ", value)) break;

        switch (static_cast<int>(choice)) {
            case 1: showResult(value, "km", kmToMiles(value), "miles"); break;
            case 2: showResult(value, "C", celsiusToFahrenheit(value), "F"); break;
            case 3: showResult(value, "kg", kgToPounds(value), "lb"); break;
        }
    }
    cout << "Goodbye!" << endl;
    return 0;
}
```

## Look at it again

- `main` shows the whole story without any details.
- To add a conversion, you write one small function, one menu line and one `case`.
- `readNumber` reports failure with its return value, and hands back the number through a reference.

## Make it better

1. Add the reverse conversions.
2. Refuse values that are impossible, such as a temperature below -273.15 C.
3. After the next group, write tests for the three calculations with `assert`. Compare `double` values with a tolerance.
