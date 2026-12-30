---
title: "Project: text analyser"
reviewed: 2026-12-30
reviewEveryMonths: 12
---

Give the program a line of text and it reports what is inside: words, letters, the longest word and the most common letter. Search engines, spelling checkers and spam filters all start with steps like these.

## What it does

```text
Enter some text:
Never odd or even

Characters:   17
Words:        4
Vowels:       6
Longest word: Never
Most common:  e (4 times)
Palindrome:   yes
```

## What you practise

`getline`, `<cctype>`, looping over a string, splitting into words and counting with letters as array positions.

## Plan first

Give each question its own function. Each takes a `const string&` and returns an answer.

A **palindrome** reads the same in both directions when you ignore spaces, punctuation and case. So first build a cleaned copy with only small letters, then compare it from both ends.

**Cases to test:** an empty line, a line of only spaces, a single letter, and text with punctuation such as `A man, a plan, a canal: Panama`.

## Hints

- `istringstream` splits text at spaces for you.
- `isalpha` and `tolower` need an `unsigned char` to be safe with every byte.
- Cleaning the text first makes three of the functions simpler.

## One solution

```cpp
#include <cctype>
#include <iostream>
#include <sstream>
#include <string>
using namespace std;

// Keeps only English letters, all in lower case
string cleaned(const string& text) {
    string result;
    for (unsigned char c : text) {
        if (isalpha(c)) result += static_cast<char>(tolower(c));
    }
    return result;
}

int countWords(const string& text) {
    istringstream stream(text);
    string word;
    int count = 0;
    while (stream >> word) count++;
    return count;
}

string longestWord(const string& text) {
    istringstream stream(text);
    string word, longest;
    while (stream >> word) {
        if (word.size() > longest.size()) longest = word;
    }
    return longest;
}

int countVowels(const string& letters) {
    const string vowels = "aeiou";
    int count = 0;
    for (char c : letters) {
        if (vowels.find(c) != string::npos) count++;
    }
    return count;
}

bool isPalindrome(const string& letters) {
    return !letters.empty() && letters == string(letters.rbegin(), letters.rend());
}

void printMostCommon(const string& letters) {
    int count[26] = {};
    for (char c : letters) count[c - 'a']++;
    int best = 0;
    for (int i = 1; i < 26; i++) {
        if (count[i] > count[best]) best = i;
    }
    cout << "Most common:  " << static_cast<char>('a' + best)
         << " (" << count[best] << " times)\n";
}

int main() {
    cout << "Enter some text:" << endl;
    string text;
    getline(cin, text);

    const string letters = cleaned(text);
    if (letters.empty()) {
        cout << "There are no letters in that text." << endl;
        return 0;
    }

    cout << "\nCharacters:   " << text.size()
         << "\nWords:        " << countWords(text)
         << "\nVowels:       " << countVowels(letters)
         << "\nLongest word: " << longestWord(text) << "\n";
    printMostCommon(letters);
    cout << "Palindrome:   " << (isPalindrome(letters) ? "yes" : "no") << endl;
    return 0;
}
```

## Look at it again

- `string(letters.rbegin(), letters.rend())` builds the reversed text. Try writing the version with two positions as well.
- The program handles **English** letters only. Text in Bangla uses several bytes for each letter and needs a Unicode library. Knowing the limits of your program, and stating them, is part of the job.

## Make it better

1. Count the sentences.
2. Remove punctuation from the longest word, so that `hello,` becomes `hello`.
3. Print how often **every** letter appears, as a small chart.
4. After you have learned `map`, find the most common **word**.
