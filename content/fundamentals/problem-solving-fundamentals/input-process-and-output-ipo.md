---
title: Input, process and output (IPO)
reviewed: 2026-12-30
reviewEveryMonths: 12
---

**IPO** stands for **input, process, output**. It is the basic shape of computing: data comes in, work is done on it, and a result goes out. Seeing a problem this way turns a vague task into three concrete questions.

## Think of a vending machine

You insert coins and press a button: **input**. The machine checks the money and selects the item: **process**. The snack drops and you get change: **output**.

It also remembers how many snacks are left. That remembered information is called **state** or **storage**, and it is why the fuller model is often written as input, process, output and storage.

## The three parts

- **Input** can come from the keyboard, a mouse click, a file, a sensor, a database or another program.
- **Process** is the calculating, comparing, sorting and deciding. Most of your thinking goes here.
- **Output** can be text on a screen, a saved file, a sound, or data sent to another program.

## A worked example

> Read two numbers and print their average.

| Input | Process | Output |
| --- | --- | --- |
| two numbers | add them, divide by 2 | the average |

```cpp
#include <iostream>
using namespace std;

int main() {
    double a = 0, b = 0;
    cin >> a >> b;                   // input
    double average = (a + b) / 2;    // process
    cout << average << endl;         // output
    return 0;
}
```

For the input `6 10` it prints `8`, and for `3 4` it prints `3.5`.

## Work backwards from the output

Experienced developers often start at the **end**:

1. What exactly must come out?
2. What do I need in order to calculate that?
3. Which of those am I given, and which must I compute?

For "print the final price after tax", you need the price and the tax rate. If nobody gives you the rate, you have found a missing input before writing a line.

## Never trust input

The process assumes the input makes sense. Real users type letters where numbers belong. A careful program checks first:

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    if (!(cin >> age) || age < 0) {   // reading failed, or value is impossible
        cout << "Please enter a valid age." << endl;
        return 1;                     // non-zero means something went wrong
    }
    cout << "Next year you will be " << age + 1 << endl;
    return 0;
}
```

This is called **input validation**. In large systems it is also a matter of security, because a great many attacks begin with input the programmer did not expect.

## From experience

Keep the three parts **separate** in your code. A calculation that reads from the keyboard and prints in the middle can only ever be used one way. A calculation that just takes values and returns a result can be reused and tested. You will learn to do this with functions.

## Common mistakes

- **Mixing reading, calculating and printing** in one tangle.
- **Using a value that was never input or assigned.**
- **Assuming input is always valid.**

## Check yourself

1. Identify input, process and output for converting Celsius to Fahrenheit with `F = C * 9 / 5 + 32`.
2. What is the stored state in an online shopping basket?
3. Write a program that reads the width and height of a room and prints its area, refusing negative values.

## Answers

1. Input: the temperature in Celsius. Process: multiply by 9, divide by 5, add 32. Output: the temperature in Fahrenheit.
2. The items in the basket and their quantities. They are remembered between clicks.
3. Check before you calculate:

   ```cpp
   double width = 0, height = 0;
   if (!(cin >> width >> height) || width < 0 || height < 0) {
       cout << "Please enter two values of zero or more." << endl;
   } else {
       cout << width * height << endl;
   }
   ```
