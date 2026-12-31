---
title: 'Dynamic pages: one file for many addresses'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

The shop has fifty drinks, and each should have its own page. You will not create fifty folders. You write **one** page with a gap in the address.

## Think of a form letter

A company writes to all its customers: "Dear ____, thank you for your order." The letter is written once, and the name is filled in. A dynamic page is such a letter. The gap is in the **address**.

## Our data

From now on, we need some drinks. Create this file. We will use it in many notes:

```ts
// lib/drinks.ts
export type Drink = {
  id: string;
  name: string;
  description: string;
  cents: number;
  group: "hot" | "cold";
};

export const drinks: Drink[] = [
  { id: "espresso", name: "Espresso", description: "Small and strong.", cents: 200, group: "hot" },
  { id: "latte", name: "Latte", description: "Espresso with a lot of warm milk.", cents: 350, group: "hot" },
  { id: "cold-brew", name: "Cold brew", description: "Twelve hours in cold water.", cents: 400, group: "cold" },
];

export function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}
```

## The gap: square brackets

A folder name in **square brackets** is a placeholder:

```tsx
// app/menu/[id]/page.tsx
import { notFound } from "next/navigation";
import { drinks, formatPrice } from "@/lib/drinks";

export function generateStaticParams() {
  return drinks.map((drink) => ({ id: drink.id }));
}

export default async function DrinkPage({ params }: PageProps<"/menu/[id]">) {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);

  if (!drink) notFound();

  return (
    <article>
      <h1>{drink.name}</h1>
      <p>{drink.description}</p>
      <p>{formatPrice(drink.cents)}</p>
    </article>
  );
}
```

`/menu/latte` and `/menu/espresso` now both use this file. There is a lot in it, so let us go slowly.

### `params`: what stands in the gap?

`params` is an object with the values from the address. The name is the same as in the brackets: `[id]` becomes `id`.

**You have to wait for it: `await params`.** Next.js begins to build the page before the address is known, so `params` is a promise. This is why the component is `async`. In React, this was not possible. A **Server Component** may do it.

`PageProps<"/menu/[id]">` is the type. Next.js creates it from your folders. You do not have to import it.

### `notFound`: there is no such drink

Anybody can type `/menu/pizza`. `notFound()` stops everything and shows the "not found" page. Never forget this case. (Next.js has often already started to send the page at this moment. Then the status stays 200, but it adds a note for search engines: "do not list this page".)

### `generateStaticParams`: prepare them in advance

This function gives a list of all the ids that you know already. While you build (`npm run build`), Next.js then prepares a finished page for each of them. The visitor gets it at once, and the server has nothing to do.

In the terminal, you see it like this. The circle `○` means "finished in advance":

```text
└   /menu/[id]
  ├ ○ /menu/espresso
  ├ ○ /menu/latte
  └ ○ /menu/cold-brew
```

## Linking to them

```tsx
// app/menu/page.tsx
import Link from "next/link";
import { drinks, formatPrice } from "@/lib/drinks";

export default function MenuPage() {
  return (
    <>
      <h1>Our menu</h1>
      <ul>
        {drinks.map((drink) => (
          <li key={drink.id}>
            <Link href={`/menu/${drink.id}`}>{drink.name}</Link>, {formatPrice(drink.cents)}
          </li>
        ))}
      </ul>
    </>
  );
}
```

## What if I do not know all of them?

Ten thousand products, and new ones every day? Then give back only the most important ones in `generateStaticParams`. The others are made when somebody opens them for the first time.

But then there is a moment in which the visitor has to **wait** for the unknown page. Next.js wants to show something in the meantime. So you put the part that needs `params` into its own component, with a `Suspense` around it:

```tsx
// app/guests/[name]/page.tsx
import { Suspense } from "react";

async function Greeting({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return <h1>Hello, {decodeURIComponent(name)}!</h1>;
}

export default function GuestPage({ params }: PageProps<"/guests/[name]">) {
  return (
    <main>
      <Suspense fallback={<h1>One moment…</h1>}>
        <Greeting params={params} />
      </Suspense>
      <p>Nice to see you.</p>
    </main>
  );
}
```

Notice: `GuestPage` passes on the **promise**, and does not wait for it itself. Only `Greeting` waits. So "Nice to see you." can be shown at once.

If you forget the `Suspense`, Next.js shows you a clear message with the solution. In *Showing something while people wait*, you will learn more about it.

(`decodeURIComponent` turns `%20` in an address back into a space.)

## More than one gap

| Folder | Address | `params` |
| --- | --- | --- |
| `menu/[id]` | `/menu/latte` | `{ id: "latte" }` |
| `[city]/[shop]` | `/berlin/north` | `{ city: "berlin", shop: "north" }` |
| `docs/[...path]` | `/docs/a/b/c` | `{ path: ["a", "b", "c"] }` |

Three dots mean: "as many parts as you like". You will rarely need this.

## Good addresses

`/menu/cold-brew` is better than `/menu/8371`. People understand it, and so do search engines. Such a readable part is called a **slug**. It has small letters and hyphens, and no spaces.

## Common mistakes

- **Forgetting `await` in front of `params`.** TypeScript tells you: "Property 'id' does not exist on type 'Promise'".
- **No `notFound()`.** The page breaks at an unknown address.
- **The name does not fit.** `[id]` in the folder and `slug` in the code.
- **Trusting the value.** It comes from outside. Anybody can type anything there.

## Check yourself

1. How must a folder be called so that `/news/42` and `/news/43` use the same page?
2. Why do you write `await params`?
3. What does `generateStaticParams` do?
4. Somebody opens `/menu/unicorn`. What should happen?

## Answers

1. For example, `app/news/[id]`.
2. `params` is a promise, because Next.js already starts building before the address is known.
3. It lists the values for which pages are prepared while the app is being built.
4. You call `notFound()`, and the visitor sees a "not found" page.
