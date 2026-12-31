---
title: 'Remembering results with "use cache"'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

The menu changes perhaps once a week. But if a thousand people visit your page, your server asks the database a thousand times for the same thing. That is a waste. Let it **remember** the answer.

## Think of a pot of soup

A cook does not make a new soup for every guest. In the morning, they cook **one big pot**. Everybody gets some of it, at once. When the pot is too old, they cook a new one.

- The pot is the **cache**.
- "How long is it good?" is the **lifetime**.

## `'use cache'`

```ts
// lib/menu.ts
import { cacheLife } from "next/cache";

export async function getMenu(): Promise<string[]> {
  "use cache";
  cacheLife("hours");

  console.log("Asking the database…");
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return ["Espresso", "Latte", "Cold brew"];
}
```

```tsx
// app/page.tsx
import { getMenu } from "@/lib/menu";

export default async function HomePage() {
  const menu = await getMenu();
  return (
    <ul>
      {menu.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
```

There are two new lines:

- **`"use cache"`** as the first line of the function: "Remember what comes out here."
- **`cacheLife("hours")`**: how long it stays fresh.

And look at the page: there is **no `Suspense`**! The result is known in advance, so nobody has to wait. Next.js even cooks the soup while your app is being built.

## How long?

| Name | A new pot is cooked after | Good for |
| --- | --- | --- |
| `"minutes"` | 1 minute | News, stock |
| `"hours"` | 1 hour | A menu, a list of products |
| `"days"` | 1 day | Blog posts |
| `"weeks"` | 1 week | Rarely changed pages |
| `"max"` | 30 days | Things that hardly ever change |

Always write a `cacheLife`. Then everybody who reads your code knows what you had in mind.

What happens after an hour? The next visitor still gets the **old** soup, at once. In the background, the cook makes a new one. The visitor after that gets the fresh one. So nobody waits. (Only if it is much too old does somebody have to wait for the new one.)

## Different questions, different pots

If your function gets a value, there is one pot **for each value**:

```ts
// lib/drink.ts
import { cacheLife } from "next/cache";
import { drinks } from "@/lib/drinks";

export async function getDrink(id: string) {
  "use cache";
  cacheLife("hours");
  return drinks.find((drink) => drink.id === id) ?? null;
}
```

`getDrink("latte")` and `getDrink("espresso")` are remembered separately. You do not have to do anything for this.

## You can also remember a component

```tsx
// app/popular/page.tsx
import { cacheLife } from "next/cache";

async function PopularDrinks() {
  "use cache";
  cacheLife("days");

  const response = await fetch("https://jsonplaceholder.typicode.com/users?_limit=3");
  const users: { id: number; name: string }[] = await response.json();

  return (
    <ol>
      {users.map((user) => (
        <li key={user.id}>The favourite drink of {user.name}</li>
      ))}
    </ol>
  );
}

export default function PopularPage() {
  return (
    <>
      <h1>Popular drinks</h1>
      <PopularDrinks />
    </>
  );
}
```

Function or component? If the same data is used in several places, remember the **function**. If it is only about this one piece, the component is fine.

## What must never go into the pot?

Everybody eats from the same pot. So **nothing personal** may be in it:

- the cart of a guest,
- the name of the person who is logged in,
- a bank balance.

Next.js helps you here. If you read a **cookie** inside `"use cache"`, you get an error. Personal things belong into a component **without** a cache, with `Suspense` around it.

And things that must be **exact at this moment**, such as "3 seats left", should not be remembered either.

## Three kinds of content on one page

Now you can understand how a modern page works:

```tsx
// app/shop/page.tsx
import { cookies } from "next/headers";
import { Suspense } from "react";
import { getMenu } from "@/lib/menu";

// 2. Remembered: the same for everybody
async function Menu() {
  const menu = await getMenu();
  return <p>{menu.join(", ")}</p>;
}

// 3. Fresh: different for each visitor
async function Greeting() {
  const name = (await cookies()).get("guest")?.value ?? "stranger";
  return <p>Hello, {name}!</p>;
}

export default function ShopPage() {
  return (
    <>
      {/* 1. Fixed */}
      <h1>Bean &amp; Cup</h1>
      <Menu />
      <Suspense fallback={<p>Hello!</p>}>
        <Greeting />
      </Suspense>
    </>
  );
}
```

1. **Fixed:** the heading. It never changes.
2. **Remembered:** the menu. It is the same for everybody.
3. **Fresh:** the greeting. It comes later for each person.

Numbers 1 and 2 are prepared in advance and arrive at once. Number 3 is filled in. In the terminal, such a page has the sign `◐`: "partly prepared".

This is the great strength of Next.js: you do not have to choose between "quick" and "personal". You decide it **for each part**.

## Time and random numbers

`Date.now()` and `Math.random()` are different every time. Next.js wants to know what you mean: should there be one value for everybody, or a new one for each visit? If you use them directly, you see an error with both solutions: remember it, or wait for the visit with `await connection()` inside a `Suspense`.

## Common mistakes

- **Remembering personal data.** Everybody could see it.
- **Being surprised about old data.** Think about the lifetime. How to throw away a pot at once, you will learn in *Refreshing data*.
- **`"use cache"` on everything.** Is the question to the database quick, and does the answer change often? Then leave it.
- **Testing it only with `npm run dev`.** Try it with `npm run build` and `npm run start` too. Only there do you see the real behaviour.

## Check yourself

1. What does `"use cache"` do?
2. Why does a remembered component need no `Suspense`?
3. May the name of the logged-in person be in a cache like this?
4. `cacheLife("hours")`: a visitor comes after 70 minutes. What do they see?

## Answers

1. It remembers the result of a function or a component and uses it for the next visitors.
2. The result is already known, so nobody has to wait.
3. No. Everybody shares the same memory.
4. The old result, at once. In the background, a new one is made for the next visitor.
