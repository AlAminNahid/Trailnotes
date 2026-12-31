---
title: Loading data on the server
reviewed: 2026-12-30
reviewEveryMonths: 6
---

In React, loading data was difficult: an effect, three states, cancelling. On the server, it is one line. You simply **wait** for the data and then draw the page.

## Think of shopping before you cook

A cook does not serve an empty plate and then run to the market. They **first** fetch the ingredients and **then** cook. A Server Component does exactly this.

## `async` and `await` in a component

```tsx
// app/page.tsx
import { Suspense } from "react";

type User = { id: number; name: string; email: string };

async function getUsers(): Promise<User[]> {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  if (!response.ok) throw new Error(`The server answered with ${response.status}`);
  return response.json();
}

async function UserList() {
  const users = await getUsers();

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

export default function HomePage() {
  return (
    <>
      <h1>Our regular guests</h1>
      <Suspense fallback={<p>Loading the guests…</p>}>
        <UserList />
      </Suspense>
    </>
  );
}
```

Compare this with React: no `useEffect`, no `useState`, no "is loading". `UserList` acts as if the data were there. What people see while they wait is decided by the `Suspense` around it.

Why is the `Suspense` necessary? The data comes **fresh** for every visitor, and this takes a moment. Next.js wants to know what it should show until then. The next note is about this.

## What can I wait for?

For everything that gives a promise:

- `fetch` to another server,
- a question to your **database**,
- a file on the server.

The code never leaves the server. So you may use secret keys here:

```ts
// lib/weather.ts
import "server-only";

export async function getWeather(city: string): Promise<string> {
  const params = new URLSearchParams({ q: city, key: process.env.WEATHER_KEY ?? "" });
  const response = await fetch(`https://api.example.com/weather?${params}`);
  if (!response.ok) throw new Error("No weather today");
  return response.text();
}
```

In a pure React app, everybody could have read this key.

## Put the loading into its own files

Do not write `fetch` directly into the page. A good place is `lib`:

```text
app/menu/page.tsx     shows the drinks
lib/data.ts           knows where they come from
```

If you change from a service to your own database one day, the page stays as it is.

## One after another, or together?

You know this from *Promises, async and await*:

```tsx
// app/dashboard/page.tsx
import { Suspense } from "react";

async function getOrders(): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return 184;
}

async function getGuests(): Promise<number> {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return 23;
}

async function Numbers() {
  const [orders, guests] = await Promise.all([getOrders(), getGuests()]);
  return (
    <p>
      {orders} orders, {guests} new guests
    </p>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Loading the numbers…</p>}>
      <Numbers />
    </Suspense>
  );
}
```

With `Promise.all`, both start at the same time. If you wrote two `await`s below each other, it would take twice as long.

Or you make two components from it, each with its own `Suspense`. Then the quicker one appears first.

## Two components need the same data

The header shows the name of the guest, and the page does too. Do you have to load it twice? No. If you call the **same `fetch`** with the same address twice while one page is being built, Next.js asks only once.

For a database, wrap the function in `cache` from React:

```ts
// lib/guest.ts
import { cache } from "react";

export const getGuest = cache(async (id: string) => {
  console.log("Asking the database");
  return { id, name: "Mina" };
});
```

So every component may simply call `getGuest(...)` when it needs it. You do not have to pass the guest down through ten components.

Careful: this memory lasts only for **one** visit. For remembering longer, there is `'use cache'`, which comes in a later note.

## Do I still need `useEffect` for data?

Rarely. Load in the browser only if:

- the data depends on something that only the browser knows, such as the location,
- it should be refreshed again and again, such as a chat,
- it follows what somebody types at the moment.

For this, take a library such as TanStack Query, as in React.

## Common mistakes

- **`"use client"` on a component with `await`.** It does not work.
- **An address of your own app in `fetch`.** Do not ask your own `/api/drinks` from a Server Component. Call the function behind it directly. Otherwise, your server sends itself a letter.
- **Not checking `response.ok`.**
- **Everything one after another.** Use `Promise.all`.

## Check yourself

1. How does a Server Component load data?
2. Why may you use a secret key here?
3. You need orders and guests, and neither depends on the other. How do you load them?
4. What does `cache` from React do?

## Answers

1. The component is `async` and waits with `await`.
2. The code runs only on the server and is never sent to the browser.
3. Together with `Promise.all`, or in two components with their own `Suspense`.
4. It remembers the result while one page is being built, so several components can use it with only one question to the database.
