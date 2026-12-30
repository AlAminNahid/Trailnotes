---
title: Structure and good habits
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Your app grows, and one day you do not know any more where things are. This note collects what experienced teams do so that a project stays easy to work with.

## Think of a kitchen with stations

In a big kitchen, there is a station for salads, one for meat and one for desserts. Each has its own knives and its own ingredients. The cook does not run through the whole kitchen for every dish. Organise your code in the same way: **what belongs together lies together.**

## Folders

**In a small project,** you need no plan. Up to about 15 files, everything may lie in `src`.

**Later, sort by topics** and not by kinds of files:

```text
src/
├── main.tsx
├── App.tsx
├── components/          building blocks for the whole app
│   ├── Button.tsx
│   └── TextField.tsx
├── features/
│   ├── cart/
│   │   ├── Cart.tsx
│   │   ├── CartLine.tsx
│   │   ├── cartReducer.ts
│   │   └── cartReducer.test.ts
│   └── drinks/
│       ├── DrinkList.tsx
│       └── useDrinks.ts
└── lib/                 helpers without React
    └── formatPrice.ts
```

If you want to change something in the cart, you find everything in **one** folder. And if the cart is no longer needed, you delete one folder.

## The rules of React

These are not matters of taste. If you break them, strange mistakes happen:

1. **Components and hooks are pure.** The same input gives the same picture, and nothing else happens.
2. **Never change props and state directly.**
3. **Hooks only at the top.** Not in an `if`, a loop or an event function. (The only exception is `use`.)
4. **Do not call components as functions.** Write `<Cart />` and not `Cart()`.

The linter checks most of this for you. Run `npm run lint` before you share your code. If your project uses ESLint, the plugin `eslint-plugin-react-hooks` belongs to it.

## Good components

- **One job.** If the name needs an "and", split it.
- **Few props.** If there are more than about seven, ask yourself whether `children` or an object would be better.
- **Props say what, not how.** `isImportant` is better than `redAndBold`.
- **A clear order inside:** hooks, calculated values, event functions, picture.

```tsx
import { useState } from "react";

type Item = { id: string; name: string; cents: number };

export default function PriceList() {
  // 1. Hooks
  const [items] = useState<Item[]>([
    { id: "latte", name: "Latte", cents: 350 },
    { id: "tea", name: "Tea", cents: 250 },
  ]);
  const [isExpanded, setIsExpanded] = useState(false);

  // 2. Calculated values
  const visible = isExpanded ? items : items.slice(0, 1);

  // 3. Event functions
  function toggle() {
    setIsExpanded(!isExpanded);
  }

  // 4. The picture
  return (
    <section>
      <ul>
        {visible.map((item) => (
          <li key={item.id}>{item.name}</li>
        ))}
      </ul>
      <button onClick={toggle}>{isExpanded ? "Show less" : "Show all"}</button>
    </section>
  );
}
```

If every component looks like this, everybody finds their way at once.

## Good state

A short summary of everything that you have learned:

| Question | Answer |
| --- | --- |
| Can I calculate it? | Then no state |
| Does only one component need it? | Leave it there |
| Do two need it? | Into the common parent |
| Does nearly everybody need it? | Context. If it changes often, Zustand or Redux Toolkit |
| Should a link contain it? | Into the address |
| Does it come from a server? | TanStack Query or a framework |
| Must wrong situations be impossible? | One state with a `status`, and not three `boolean`s |

The last line is worth a second look. With `isLoading`, `isError` and `isDone`, all three could be true at once. With `status: "loading" | "error" | "done"`, this can never happen.

## For everybody

- **Real buttons, real links, real labels.** Then your app also works with a keyboard and a screen reader.
- **Is the focus in the right place?** If a window opens, the focus goes in, and when it closes, it goes back. `<dialog>` does this for you.
- **Unplug your mouse** once a week and use your own app.

## Before you install a package

There is a package for everything. Ask first:

1. Can I write it in twenty lines myself?
2. When was the last version published?
3. How big is it? Every visitor has to load it.
4. Does the browser perhaps already have it, such as `<dialog>` or `Intl.DateTimeFormat`?

## What comes after React?

You now know the foundation. These are good next steps:

- **Next.js:** pages from the server, better for search engines, and frontend and backend in one project.
- **TanStack Query:** if your app loads a lot of data.
- **React Native:** apps for phones.

In Next.js, you will meet **Server Components**. They are components that run only on the server and send finished HTML. The way of thinking stays the same: props, composition, one job for each component.

## Common mistakes

- **Planning the perfect folders on the first day.** Start simple and tidy up when it hurts.
- **Making everything reusable.** Copying twice is fine. Build a shared component only with the third time.
- **Ignoring the warnings** in the Console. React writes them for a good reason.

## Check yourself

1. How do you sort the files in a bigger project?
2. Name two rules of React that you must never break.
3. Why is one `status` better than three `boolean`s?
4. What do you ask before you install a package?

## Answers

1. By topics: everything about the cart in one folder.
2. For example: hooks only at the top, and never change props or state directly.
3. There is always exactly one situation. Contradictions such as "loading and error" are impossible.
4. Can I write it myself, is it still looked after, how big is it, and does the browser already have it?
