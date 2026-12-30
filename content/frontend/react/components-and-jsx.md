---
title: Components and JSX
reviewed: 2026-12-30
reviewEveryMonths: 12
---

A React app is made of **components**. A component is simply a **function that gives back a piece of the page**.

## Think of a stamp

You cut a stamp once. After that, you can press it onto the paper as often as you like. A component is such a stamp: you write it once and use it everywhere.

## Your first component

```tsx
function Coffee() {
  return <li>Latte</li>;
}

export default function App() {
  return (
    <ul>
      <Coffee />
      <Coffee />
      <Coffee />
    </ul>
  );
}
```

This shows a list with three lattes.

- `Coffee` is a normal function. It gives back JSX.
- `<Coffee />` **uses** it. You write it like an HTML tag.

**The name must begin with a capital letter.** This is how React knows the difference: `<coffee />` would be an HTML tag that does not exist, and `<Coffee />` is your component.

## JSX is nearly HTML

There are only a few rules that are different:

**1. One element around everything.** A function can give back only one thing. If you have two, put something around them. If you do not want an extra `<div>`, use the empty tag `<> </>`. It is called a **fragment**:

```tsx
export default function App() {
  return (
    <>
      <h1>Our menu</h1>
      <p>Fresh every day</p>
    </>
  );
}
```

**2. Every tag must be closed.** In HTML, you may write `<br>`. In JSX, it must be `<br />`, and also `<img />` and `<input />`.

**3. `className` and `htmlFor`.** `class` and `for` already have a meaning in JavaScript. So in JSX they are called `className` and `htmlFor`:

```tsx
export default function App() {
  return (
    <form>
      <label className="font-bold" htmlFor="name">Name</label>
      <input id="name" />
    </form>
  );
}
```

**4. Names of attributes are in camelCase:** `onClick`, `tabIndex`, `strokeWidth`. Attributes that start with `aria-` and `data-` stay as they are.

If you have HTML and want JSX, there are free converters. Search for "HTML to JSX".

## Curly brackets: a window to JavaScript

Inside JSX, `{ }` opens a window. Behind it, normal JavaScript runs, and the **result** appears on the page:

```tsx
export default function App() {
  const shop = "Bean & Cup";
  const cups = 3;
  const price = 3.5;

  return (
    <section>
      <h1>{shop.toUpperCase()}</h1>
      <p>Total: {(cups * price).toFixed(2)} euros</p>
      <img src="/latte.jpg" alt={`${cups} cups of coffee`} />
    </section>
  );
}
```

You can put everything in there that **gives a value**: a variable, a calculation, a function call. You cannot put an `if` or a `for` in there, because they do not give a value. You will learn in a later note how to do this.

An **object** cannot be shown directly. `<p>{coffee}</p>` gives an error. Say what you want to see: `<p>{coffee.name}</p>`.

## The text is safe

Do you remember the danger with `innerHTML`? In React, you do not have to worry:

```tsx
export default function App() {
  const fromVisitor = "<b>Hello</b>";
  return <p>{fromVisitor}</p>;
}
```

The page shows the signs `<b>Hello</b>` as text. React never reads a text as HTML by itself.

## Components in components

You build a page from big pieces, and the big pieces from small ones:

```tsx
function Header() {
  return <header>Bean &amp; Cup</header>;
}

function Menu() {
  return (
    <ul>
      <li>Espresso</li>
      <li>Latte</li>
    </ul>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Menu />
    </>
  );
}
```

`App` is the **parent** of `Header` and `Menu`, and they are its **children**. The whole app is a tree, like the HTML.

### One important rule

Write each component **at the top level** of the file, and never inside another component:

```tsx
export default function App() {
  function Menu() {
    return <p>Do not do this!</p>;
  }
  return <Menu />;
}
```

It works at first. But every time `App` runs, a **new** `Menu` is created. React throws the old one away, and everything that was typed into it is gone.

## Which piece becomes a component?

Good reasons are:

- You need it **more than once**.
- It has **one clear job**, such as a header or a search field.
- A file gets so long that you have to search.

You do not have to split everything at once. If you notice later that a piece should be on its own, cut it out then.

Usually, each bigger component gets a file with the same name: `Header.tsx`. You fetch it with `import Header from "./Header.tsx"`.

## Common mistakes

- **A small letter at the beginning** of the name.
- **`class` and not `className`.**
- **Two elements without something around them.**
- **Forgetting `return`.** Then the component shows nothing.
- **A component inside a component.**

## Check yourself

1. How does React know that `<Menu />` is your component and not an HTML tag?
2. What are the curly brackets in JSX for?
3. You want to give back two paragraphs without an extra `<div>`. How?
4. Why is `<p>{coffee}</p>` wrong if `coffee` is an object?

## Answers

1. By the capital letter.
2. Inside them, JavaScript runs, and the result appears on the page.
3. With a fragment: `<> ... </>`.
4. React cannot show an object. You have to choose a field, such as `coffee.name`.
