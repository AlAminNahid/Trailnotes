---
title: "Project: number guessing game"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

The computer thinks of a number and you try to find it. This small game uses every idea from the loops group, and shows how to create random numbers.

## What it does

```text
I am thinking of a number from 1 to 100.
Your guess: 50
Too low.
Your guess: 75
Too high.
Your guess: 62
Correct! You needed 3 guesses.
```

After 7 wrong guesses the game ends and shows the number.

## What you practise

`while` or `for` loops, `break`, counters, `if` chains and input checking.

## Plan first

1. Choose a secret number.
2. Repeat, at most 7 times: read a guess, compare it, give a hint.
3. Stop early if the guess is right.
4. If the player never found it, show the secret.

**Cases to test:** right at the first try, right at the last try, never right, and letters instead of a number. While testing, set the secret to a fixed number such as 62.

## Random numbers

```cpp
random_device seed;                               // a different start each run
mt19937 generator(seed());                        // produces the numbers
uniform_int_distribution<int> pick(1, 100);       // each value equally likely
int secret = pick(generator);
```

These come from `<random>`. Older code uses `rand() % 100 + 1`. It is shorter, but some numbers come up slightly more often, and without a seed the sequence is the same every time.

## Hints

- A `bool` named `found` tells you, after the loop, how it ended.
- When reading fails, `cin` stops working until it is repaired. For this version, simply end the game.

## One solution

```cpp
#include <iostream>
#include <random>
using namespace std;

int main() {
    const int LOW = 1, HIGH = 100, MAX_GUESSES = 7;

    random_device seed;
    mt19937 generator(seed());
    uniform_int_distribution<int> pick(LOW, HIGH);
    const int secret = pick(generator);

    cout << "I am thinking of a number from " << LOW << " to " << HIGH << "." << endl;

    bool found = false;
    for (int guesses = 1; guesses <= MAX_GUESSES; guesses++) {
        cout << "Your guess: ";
        int guess = 0;
        if (!(cin >> guess)) {
            cout << "That is not a number. Game over." << endl;
            return 1;
        }

        if (guess == secret) {
            cout << "Correct! You needed " << guesses << " guesses." << endl;
            found = true;
            break;
        }
        cout << (guess < secret ? "Too low." : "Too high.") << endl;
    }

    if (!found) {
        cout << "Out of guesses. The number was " << secret << "." << endl;
    }
    return 0;
}
```

## Why seven guesses are enough

Always guess the middle of what is left. Each answer removes about half: 100, 50, 25, 12, 6, 3, 1. Seven guesses always find a number from 1 to 100. This idea is called **binary search**, and it is one of the most important algorithms you will meet later.

## Make it better

1. Print "1 guess" and not "1 guesses".
2. Ignore guesses outside the range without counting them.
3. Ask "Play again?" at the end. Which kind of loop fits?
4. Swap the roles: **you** think of a number and the computer guesses.
