---
title: 'Project: café website'
reviewed: 2026-12-30
reviewEveryMonths: 6
---

Your first website with Next.js. It has several pages, one frame and a page for each drink. When it is finished, **every page is prepared in advance**, and so it is as fast as a website can be.

## What it does

- `/`: the start page with a welcome and the drink of the week
- `/menu`: all drinks, sorted into hot and cold
- `/menu/latte`: one page for each drink
- `/visit`: address and opening hours
- A header with a menu that shows which page is open
- A friendly page for unknown addresses

## What you practise

Folders as addresses, layouts, `<Link>`, a dynamic page, `notFound`, fonts, and one tiny Client Component.

## Plan first

Draw the folder structure before you write code:

```text
app/
├── layout.tsx
├── globals.css
├── not-found.tsx
├── page.tsx
├── menu/
│   ├── page.tsx
│   └── [id]/page.tsx
└── visit/page.tsx
components/
├── DrinkCard.tsx
└── NavLink.tsx
lib/
└── drinks.ts
```

Then ask for every component: does it need a click or the address? Only `NavLink` does. Everything else can stay on the server.

## Build it step by step

1. Create the project and the file `lib/drinks.ts`.
2. Write the layout with header and footer.
3. Create the four pages, first only with a heading. Click through them.
4. Fill the pages.
5. Add the page for each drink.
6. Add `not-found.tsx`.
7. Run `npm run build` and look at the list in the terminal.

## Hints

- The file `not-found.tsx` in the folder `app` applies to all unknown addresses.
- The title of each page is `metadata.title`. With a `template` in the layout, you do not have to repeat the name of the shop.

## One solution

`lib/drinks.ts`:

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
  { id: "chai", name: "Chai latte", description: "Black tea, milk and spices.", cents: 380, group: "hot" },
  { id: "cold-brew", name: "Cold brew", description: "Twelve hours in cold water.", cents: 400, group: "cold" },
  { id: "iced-tea", name: "Iced tea", description: "With lemon and mint.", cents: 300, group: "cold" },
];

export function formatPrice(cents: number): string {
  return `€${(cents / 100).toFixed(2)}`;
}
```

`app/globals.css`:

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-brand: #92400e;
  --color-brand-soft: #fef3c7;
}
```

`components/NavLink.tsx`:

```tsx
// components/NavLink.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`py-2 font-medium hover:text-brand ${isActive ? "text-brand underline underline-offset-4" : ""}`}
    >
      {children}
    </Link>
  );
}
```

`components/DrinkCard.tsx`:

```tsx
// components/DrinkCard.tsx
import Link from "next/link";
import { formatPrice, type Drink } from "@/lib/drinks";

export default function DrinkCard({ drink }: { drink: Drink }) {
  return (
    <li className="rounded-2xl border border-gray-200 p-5">
      <h3 className="font-semibold">
        <Link href={`/menu/${drink.id}`} className="hover:underline">
          {drink.name}
        </Link>
      </h3>
      <p className="mt-1 text-gray-600">{drink.description}</p>
      <p className="mt-3 font-semibold text-brand">{formatPrice(drink.cents)}</p>
    </li>
  );
}
```

`app/layout.tsx`:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import { Lora } from "next/font/google";
import Link from "next/link";
import NavLink from "@/components/NavLink";
import "./globals.css";

const lora = Lora({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Bean & Cup", template: "%s | Bean & Cup" },
  description: "A small café next to the old station. Fresh coffee every morning.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lora.className}>
      <body className="flex min-h-dvh flex-col text-gray-900">
        <header className="border-b border-gray-200">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-8 px-4 py-3">
            <Link href="/" className="text-xl font-bold text-brand">
              Bean &amp; Cup
            </Link>
            <nav className="flex gap-6" aria-label="Main">
              <NavLink href="/menu">Menu</NavLink>
              <NavLink href="/visit">Visit us</NavLink>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">{children}</main>
        <footer className="bg-gray-100 px-4 py-6 text-center text-gray-700">Open every day from 8 to 18</footer>
      </body>
    </html>
  );
}
```

`app/page.tsx`:

```tsx
// app/page.tsx
import Link from "next/link";
import DrinkCard from "@/components/DrinkCard";
import { drinks } from "@/lib/drinks";

const drinkOfTheWeek = "chai";

export default function HomePage() {
  const drink = drinks.find((item) => item.id === drinkOfTheWeek);

  return (
    <>
      <section className="rounded-3xl bg-brand-soft p-8 md:p-14">
        <h1 className="text-4xl font-bold text-balance">Your morning starts with a good cup</h1>
        <p className="mt-3 max-w-prose text-lg text-gray-700">We roast our beans every day at five.</p>
        <Link href="/menu" className="mt-6 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white">
          See the menu
        </Link>
      </section>

      {drink && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold">Drink of the week</h2>
          <ul className="mt-4 max-w-sm">
            <DrinkCard drink={drink} />
          </ul>
        </section>
      )}
    </>
  );
}
```

`app/menu/page.tsx`:

```tsx
// app/menu/page.tsx
import type { Metadata } from "next";
import DrinkCard from "@/components/DrinkCard";
import { drinks, type Drink } from "@/lib/drinks";

export const metadata: Metadata = { title: "Menu" };

function Group({ title, items }: { title: string; items: Drink[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {items.map((drink) => (
          <DrinkCard key={drink.id} drink={drink} />
        ))}
      </ul>
    </section>
  );
}

export default function MenuPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Our menu</h1>
      <Group title="Hot drinks" items={drinks.filter((drink) => drink.group === "hot")} />
      <Group title="Cold drinks" items={drinks.filter((drink) => drink.group === "cold")} />
    </>
  );
}
```

`app/menu/[id]/page.tsx`:

```tsx
// app/menu/[id]/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { drinks, formatPrice } from "@/lib/drinks";

export function generateStaticParams() {
  return drinks.map((drink) => ({ id: drink.id }));
}

export async function generateMetadata({ params }: PageProps<"/menu/[id]">): Promise<Metadata> {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);
  return { title: drink?.name ?? "Not found", description: drink?.description };
}

export default async function DrinkPage({ params }: PageProps<"/menu/[id]">) {
  const { id } = await params;
  const drink = drinks.find((item) => item.id === id);
  if (!drink) notFound();

  return (
    <article>
      <Link href="/menu" className="text-brand hover:underline">
        ← All drinks
      </Link>
      <h1 className="mt-4 text-4xl font-bold">{drink.name}</h1>
      <p className="mt-3 text-lg text-gray-700">{drink.description}</p>
      <p className="mt-6 text-2xl font-bold text-brand">{formatPrice(drink.cents)}</p>
    </article>
  );
}
```

`app/visit/page.tsx`:

```tsx
// app/visit/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Visit us" };

const hours = [
  { days: "Monday to Friday", time: "8:00 to 18:00" },
  { days: "Saturday and Sunday", time: "9:00 to 18:00" },
];

export default function VisitPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Visit us</h1>
      <address className="mt-4 text-lg not-italic">Station Road 1, next to the old station</address>
      <dl className="mt-8 max-w-md divide-y divide-gray-200">
        {hours.map((line) => (
          <div key={line.days} className="flex justify-between gap-4 py-3">
            <dt className="font-medium">{line.days}</dt>
            <dd>{line.time}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
```

`app/not-found.tsx`:

```tsx
// app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-3xl font-bold">We could not find this page</h1>
      <p className="mt-2 text-gray-600">Perhaps the cup is empty.</p>
      <Link href="/menu" className="mt-6 inline-block text-brand underline">
        Look at the menu
      </Link>
    </div>
  );
}
```

## Look at it again

- **Only `NavLink` has `"use client"`.** All other components send no JavaScript of their own to the browser.
- **`generateMetadata`** makes the title for each drink. You will learn more about it in *Metadata and SEO*.
- **The same `DrinkCard`** is used on two pages.
- **After `npm run build`, you see the sign `○` (prepared in advance) in front of all your pages.** Nothing has to be calculated when somebody visits you.

## Check it

- [ ] Open the source code of a page (Ctrl+U). Is the text in it?
- [ ] Switch off JavaScript in the browser. Do the pages and links still work?
- [ ] Open `/menu/pizza` and `/nonsense`. Do you see your own page?
- [ ] Is the right link marked in the header, even on `/menu/latte`?
- [ ] Does every page have its own title in the tab?

## Make it better

1. Add your own photo to the start page with `<Image>`.
2. Add a group "Snacks".
3. Create a page `/about` with a second layout and a small menu of its own.
