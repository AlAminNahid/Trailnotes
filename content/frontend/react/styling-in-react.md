---
title: Styling in React
reviewed: 2026-12-30
reviewEveryMonths: 12
---

React does not decide how you make your page beautiful. You can use normal CSS, Tailwind or something else. This note shows you the usual ways, and how to build a button that fits everywhere.

## Think of clothes

A person stays the same person in a suit, in sportswear or in pyjamas. The component is the person, and the style is what it wears. You only have to decide where the clothes hang.

## The ways at a glance

| Way | How? | Good for |
| --- | --- | --- |
| **Tailwind** | Classes in `className` | Most new projects, and ours |
| **A normal CSS file** | `import "./Card.css"` | Small projects. But the names apply everywhere |
| **CSS Modules** | `import styles from "./Card.module.css"` | Your own CSS, without names that collide |
| **`style={{ }}`** | An object | Values that are calculated |

## Tailwind

You know it already. The only difference: `className`.

```tsx
export default function App() {
  return (
    <article className="max-w-xs rounded-xl border border-gray-200 p-6">
      <h2 className="text-lg font-bold">Latte</h2>
      <p className="mt-1 text-gray-600">With a lot of warm milk</p>
    </article>
  );
}
```

And here comes the big advantage: the long list of classes stands **in one component**. You write it once and use `<Card>` everywhere.

## `style` for calculated values

The width of a bar comes from your data. No class can know it in advance:

```tsx
function Bar({ percent }: { percent: number }) {
  return (
    <div className="h-3 rounded-full bg-gray-200">
      <div className="h-3 rounded-full bg-green-700" style={{ width: `${percent}%` }} />
    </div>
  );
}

export default function App() {
  return <Bar percent={60} />;
}
```

Why are there **two** curly brackets? The outer pair is the window to JavaScript, and the inner pair is an object. The names are in camelCase: `backgroundColor` and not `background-color`.

## Different classes for different cases

```tsx
function Status({ isOpen }: { isOpen: boolean }) {
  return (
    <span className={`rounded-full px-3 py-1 ${isOpen ? "bg-green-100 text-green-900" : "bg-red-100 text-red-900"}`}>
      {isOpen ? "Open" : "Closed"}
    </span>
  );
}

export default function App() {
  return <Status isOpen={false} />;
}
```

The backticks put a fixed part and a changing part together.

**Remember the big trap of Tailwind:** write class names **in full**. `` `bg-${color}-100` `` does not work, because Tailwind reads your files as text and never sees the complete name.

## A button for the whole app

This is a component that nearly every project has. It has two looks, and otherwise it can do everything that a normal button can:

```tsx
import type { ComponentProps } from "react";

const looks = {
  main: "bg-amber-800 text-white hover:bg-amber-900",
  quiet: "border border-amber-800 text-amber-900 hover:bg-amber-50",
};

type ButtonProps = ComponentProps<"button"> & {
  look?: keyof typeof looks;
};

function Button({ look = "main", className = "", ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`cursor-pointer rounded-lg px-4 py-2 font-semibold disabled:opacity-50 ${looks[look]} ${className}`}
      {...rest}
    />
  );
}

export default function App() {
  return (
    <p>
      <Button>Order</Button> <Button look="quiet">Cancel</Button> <Button disabled>Sold out</Button>
    </p>
  );
}
```

There are some new things here. Go through them slowly:

- **`looks`** is a small table with full class names.
- **`keyof typeof looks`** makes the type from it: `"main" | "quiet"`. If you add a look, the type grows with it.
- **`ComponentProps<"button">`** means: "everything that a normal `<button>` understands", such as `onClick`, `disabled` and `type`.
- **`...rest`** collects all the other props, and **`{...rest}`** passes them on to the real button. So `disabled` works without writing it down.
- **`type="button"`** stands before `{...rest}`, so somebody can still choose `type="submit"`.

You will use this pattern often: a component of your own around an HTML element.

## What if two classes want the same thing?

If the button has `px-4` and you pass `className="px-8"`, you cannot be sure who wins. The order in the HTML does not decide it. Many projects use the small package **`tailwind-merge`** for this. It throws out the older of two classes that fight.

For the beginning, a simpler way is enough: use `className` from outside only for things that the component does not set itself, such as a margin.

## Ready-made components

You do not have to build everything yourself. Difficult things such as menus, windows and calendars must also work with the keyboard and with screen readers. Good collections are **shadcn/ui** (it copies the code into your project, made with Tailwind), **Radix UI** and **React Aria**. Learn React first. Later in this group, there is a whole note about shadcn/ui.

## Common mistakes

- **`class` and not `className`.**
- **`style="color: red"`.** In React, `style` needs an object: `style={{ color: "red" }}`.
- **Class names from pieces.**
- **The same ten classes in five files.** Make a component from them.

## Check yourself

1. When do you use `style`, and when a class?
2. Why are there two curly brackets in `style={{ width: "50%" }}`?
3. What does `{...rest}` do in the button?
4. Why does `` `text-${color}-700` `` not work with Tailwind?

## Answers

1. `style` for values that are calculated while the app runs. A class for everything else.
2. The outer ones open the window to JavaScript, and the inner ones are an object.
3. It passes all the other props on to the real `<button>`, such as `onClick` or `disabled`.
4. Tailwind looks for complete names in your files and creates only those.
