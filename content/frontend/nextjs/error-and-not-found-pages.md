---
title: 'Error and "not found" pages'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Something always goes wrong: a page does not exist, the database is not reachable, or there is a mistake in the code. Your visitors should then see a friendly page with a way out, and not a white screen.

## Think of a detour sign

A road is closed. A good town puts up a sign: "Closed. Please go this way." A bad one leaves you standing in front of a hole. Your error pages are these signs.

There are two kinds of problems:

| | Expected | Unexpected |
| --- | --- | --- |
| Example | This drink does not exist | The database is down |
| Whose fault? | Nobody's | Ours |
| File | `not-found.tsx` | `error.tsx` |

## "Not found"

```tsx
// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>This page does not exist</h1>
      <Link href="/">Back to the start page</Link>
    </>
  );
}
```

It appears by itself for every unknown address. And you can call it with `notFound()`, as you have done for the drinks:

```tsx
// app/menu/[id]/page.tsx
import { notFound } from "next/navigation";
import { drinks } from "@/lib/drinks";

export function generateStaticParams() {
  return drinks.map((drink) => ({ id: drink.id }));
}

export default async function DrinkPage({ params }: PageProps<"/menu/[id]">) {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);
  if (!drink) notFound();

  return <h1>{drink.name}</h1>;
}
```

You can also put a special one into a folder, so it fits better:

```tsx
// app/menu/[id]/not-found.tsx
import Link from "next/link";

export default function DrinkNotFound() {
  return (
    <>
      <h1>We do not have this drink</h1>
      <Link href="/menu">See what we have</Link>
    </>
  );
}
```

## Unexpected errors: `error.tsx`

```tsx
// app/orders/error.tsx
"use client";

import { useEffect } from "react";

export default function OrdersError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <h1>The orders cannot be loaded</h1>
      <p>This is our fault. Please try again in a moment.</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}
```

```tsx
// app/orders/page.tsx
import { connection } from "next/server";
import { Suspense } from "react";

async function Orders() {
  await connection();
  if (Math.random() < 0.5) throw new Error("The database is not reachable");
  return <p>184 orders today</p>;
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Orders />
    </Suspense>
  );
}
```

This page breaks every second time, so that you can try it. (`await connection()` means: "wait until a visitor is really there". Otherwise, Next.js would roll the dice only once, while building.)

- **`error.tsx` must be a Client Component,** because it has a button.
- **`retry`** loads this part again.
- **`error`** has the type `unknown`, as in `catch`. We only write it to the log.

This is the *error boundary* that you know from React. Next.js writes the class for you.

### The visitor does not see the real reason

In the finished version, Next.js hides the message of an error from the server. In the browser, there is only a general sentence and a number (`digest`). This is on purpose, because error messages can contain secrets. With this number, you find the real message in the log of your server.

(While you develop, you do see everything.)

## How far does it reach?

An error looks for the **nearest** `error.tsx`, going upwards:

```text
app/
├── error.tsx              catches everything that nobody else catches
├── layout.tsx
└── orders/
    ├── error.tsx          catches errors in the orders
    └── page.tsx
```

The frame around it stays. If the orders break, the header still works, and people can go to another page.

One thing to know: an `error.tsx` does **not** catch mistakes in the `layout.tsx` of the **same** folder. For the main layout, there is `app/global-error.tsx`. It replaces the whole page, so it needs its own `<html>` and `<body>`:

```tsx
// app/global-error.tsx
"use client";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <h1>Something went wrong</h1>
        <button onClick={() => retry()}>Try again</button>
      </body>
    </html>
  );
}
```

## What about errors after a click?

`error.tsx` catches errors **while the page is being drawn**. If something goes wrong after a click, use `try` and `catch`, as in React. And for forms, you give the message back. This comes in *Forms with checks*.

## Good texts

| Bad | Good |
| --- | --- |
| "Error 500" | "The orders cannot be loaded" |
| "Unexpected token" | "This is our fault. Please try again" |
| Nothing | A button or a link that leads on |

Say what has happened, say that it is not the visitor's fault, and offer a way out.

## Common mistakes

- **Forgetting `"use client"` in `error.tsx`.**
- **Using `reset`,** as in older tutorials. The normal way today is `retry`, which also loads the data again.
- **Showing the text of the error** to the visitor.
- **Never trying it.** Throw an error on purpose and look at your page.

## Check yourself

1. Which file do you need for "this drink does not exist"?
2. Why is `error.tsx` a Client Component?
3. The orders break. Is the header still there?
4. Why does the visitor not see the real error message in the finished version?

## Answers

1. `not-found.tsx`, and you call `notFound()`.
2. It has a button that reacts to a click.
3. Yes. Only the part inside the nearest `error.tsx` is replaced.
4. It could contain secrets, such as addresses or names from the database.
