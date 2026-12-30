---
title: 'What is React?'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

**React** is a tool (a *library*) for building the visible part of an app. You build small pieces, such as a button, a card or a menu, and put them together to make a whole page. When your data changes, React updates the page for you.

You should know the basics of JavaScript and TypeScript before you start: functions, objects, lists with `map`, and modules.

## Think of LEGO and a robot

You have **LEGO bricks**: windows, doors, walls. You build a house from them. These bricks are called **components**.

Now imagine that you also have a **robot**. You do not tell it: "Take the red brick away, then put a blue one there." You only show it a **picture** of the finished house. The robot compares the picture with the house and changes only what is different.

React is this robot. You describe **how the page should look**, and React does the work.

## The problem that React solves

In the to-do project in plain TypeScript, you did all of this yourself: find elements, create elements, throw away the old list, draw everything again. You also had to think of it **after every change**.

A counter in plain JavaScript:

```js
let cups = 0;

const button = document.querySelector("#add");
const text = document.querySelector("#count");

button.addEventListener("click", () => {
  cups++;
  text.textContent = `Cups: ${cups}`;
});
```

You change the number **and** the page. With one number, this is easy. In an app with fifty things that depend on each other, you will forget something. Then the page shows something that is not true.

## The same in React

```tsx
import { useState } from "react";

export default function App() {
  const [cups, setCups] = useState(0);

  return (
    <button onClick={() => setCups(cups + 1)}>
      Cups: {cups}
    </button>
  );
}
```

You do not have to understand every word yet. Look only at the idea:

1. There is a number, `cups`.
2. There is a description: "a button that shows this number".
3. A click changes **only the number**. Nobody touches the page.

React notices that the number is different and changes the text by itself. **The page always shows what is in the data.**

People like to write it as a formula: *page = function(data)*. The same data always gives the same page.

## What is the strange HTML in the code?

`<button onClick={...}>` stands in the middle of the code. This is called **JSX**. It looks like HTML, but it is a short way to describe a piece of the page. Files with JSX end with `.jsx`, or with `.tsx` if you use TypeScript.

We use TypeScript in all React notes. It is the normal choice today, and it helps you especially with components. If you want to use JavaScript, leave out the types.

## What React is not

- **Not a new language.** It is JavaScript or TypeScript with JSX.
- **Not a complete building kit.** React takes care only of the page. For several pages, loading data and so on, you add other tools, or you take a **framework** such as **Next.js**, which is built on React and brings everything with it.
- **Not only for websites.** With React Native, you can build apps for phones.

## Do I always need React?

No. For a page that hardly changes, such as a small shop window for a café, HTML and CSS are enough. React is worth it if **a lot changes on the page**: a shopping cart, a chat, a calendar, a dashboard.

## Which version?

These notes use **React 19**. If you find an old tutorial, you can recognise it by these signs:

| Old | Today |
| --- | --- |
| `class App extends React.Component` | Functions |
| `ReactDOM.render(...)` | `createRoot(...).render(...)` |
| `create-react-app` | Vite or Next.js |
| `import React from "react"` in every file | Not necessary for JSX any more |

Everything old still helps you to understand older projects. Just do not start a new one like that.

## Common mistakes

- **Starting with React before JavaScript.** Then you do not know what belongs to React and what to the language. If `map` or `...` are new to you, go back for a moment.
- **Changing the page yourself.** In React, you do not write `document.querySelector`. You change the data.
- **Learning ten extra tools at once.** Learn React first. The others can wait.

## Check yourself

1. What is a component?
2. In React, what do you change when a number on the page should be different?
3. What does the sentence "page = function(data)" mean?
4. A tutorial begins with `create-react-app`. What do you know about it?

## Answers

1. A small piece of the page that you build once and can use many times.
2. Only the data. React changes the page.
3. The page follows from the data. The same data always gives the same page.
4. It is old. Today you start with Vite or with a framework such as Next.js.
