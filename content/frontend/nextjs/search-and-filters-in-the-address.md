---
title: Search and filters in the address
reviewed: 2026-12-30
reviewEveryMonths: 6
---

A search word or a filter can live in the state. But then it is gone after a reload, and nobody can share the result. In the **address** it is better: `/menu?search=tea`. With Next.js, the search even works on the server.

## Think of a note for the librarian

You go to the desk in a library and hand over a note: "Books about coffee, please, page 2." The librarian needs nothing else. If you give the same note to a friend, they get the same books. The part after the question mark in the address is this note.

## Reading it: `searchParams`

```tsx
// app/menu/page.tsx
import Form from "next/form";
import { Suspense } from "react";
import { drinks } from "@/lib/drinks";

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function Results({ searchParams }: { searchParams: PageProps<"/menu">["searchParams"] }) {
  const params = await searchParams;
  const search = firstValue(params.search).trim().toLowerCase();
  const found = drinks.filter((drink) => drink.name.toLowerCase().includes(search));

  if (found.length === 0) return <p>We have no drink with this name.</p>;

  return (
    <ul>
      {found.map((drink) => (
        <li key={drink.id}>{drink.name}</li>
      ))}
    </ul>
  );
}

export default function MenuPage({ searchParams }: PageProps<"/menu">) {
  return (
    <>
      <h1>Our menu</h1>

      <Form action="/menu">
        <label htmlFor="search">Search</label>
        <input id="search" name="search" type="search" />
        <button>Search</button>
      </Form>

      <Suspense fallback={<p>Searching…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </>
  );
}
```

Go through it slowly:

1. **`searchParams`** contains everything after the question mark. For `/menu?search=tea`, it is `{ search: "tea" }`.
2. As with `params`, you have to wait: `await searchParams`. The page passes on the promise, and only `Results` waits, inside the `Suspense`.
3. **`firstValue`**: somebody could write `?search=a&search=b`. Then you get a **list**. TypeScript reminds you of this.
4. **`<Form action="/menu">`** is a normal form that puts its fields into the address. Because it is `Form` from `next/form`, the page is not loaded again completely.

There is **no `"use client"`** in this example. The search works even without JavaScript.

## Filters as links

A filter with a few choices does not need a form. Links are enough:

```tsx
// app/filter/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { drinks } from "@/lib/drinks";

const groups = [
  { value: "all", label: "All" },
  { value: "hot", label: "Hot" },
  { value: "cold", label: "Cold" },
];

async function DrinkList({ searchParams }: { searchParams: PageProps<"/filter">["searchParams"] }) {
  const { group = "all" } = await searchParams;
  const visible = group === "all" ? drinks : drinks.filter((drink) => drink.group === group);

  return (
    <>
      <nav aria-label="Filter">
        {groups.map((item) => (
          <Link key={item.value} href={`/filter?group=${item.value}`} aria-current={group === item.value ? "true" : undefined}>
            {item.label}{" "}
          </Link>
        ))}
      </nav>
      <ul>
        {visible.map((drink) => (
          <li key={drink.id}>{drink.name}</li>
        ))}
      </ul>
    </>
  );
}

export default function FilterPage({ searchParams }: PageProps<"/filter">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <DrinkList searchParams={searchParams} />
    </Suspense>
  );
}
```

Every filter has its own address. People can save it, share it and use the back button.

## Searching while somebody types

If the results should change with every letter, you need a Client Component. It changes the **address**, and the server does the rest:

```tsx
// components/LiveSearch.tsx
"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

export default function LiveSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function handleChange(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (value) params.set("search", value);
      else params.delete("search");
      router.replace(`${pathname}?${params}`);
    }, 300);
  }

  return (
    <input
      type="search"
      aria-label="Search"
      defaultValue={searchParams.get("search") ?? ""}
      onChange={(event) => handleChange(event.target.value)}
    />
  );
}
```

```tsx
// app/live/page.tsx
import { Suspense } from "react";
import LiveSearch from "@/components/LiveSearch";
import { drinks } from "@/lib/drinks";

async function Results({ searchParams }: { searchParams: PageProps<"/live">["searchParams"] }) {
  const { search = "" } = await searchParams;
  const word = String(search).toLowerCase();
  return <p>{drinks.filter((drink) => drink.name.toLowerCase().includes(word)).map((drink) => drink.name).join(", ")}</p>;
}

export default function LivePage({ searchParams }: PageProps<"/live">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <LiveSearch />
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
```

- The **timer** waits until somebody stops typing for a moment. You know this as *debounce*.
- **`router.replace`** and not `push`: otherwise every letter would be a step for the back button.
- `new URLSearchParams(searchParams)` copies what is already there, so another filter in the address is not lost.
- **`defaultValue`**: after a reload, the word is still in the field.

`useSearchParams` also needs a `Suspense` around it, because the address is not known while the page is being built.

## Several pages of results

For a long list, `?page=2` belongs into the address too:

```text
/menu?search=tea&page=2
```

Read `page`, turn it into a number, and check it: what happens with `?page=-5` or `?page=abc`?

## Everything from the address is foreign

Anybody can type anything there. So:

- Compare it with a **list of allowed values**, as in the filter.
- Never build a question to a database directly from it. Use placeholders, as you will learn in *Working with a database*.

## Common mistakes

- **`useSearchParams` on the server.** There, you take the prop `searchParams`.
- **`await searchParams` directly in the page.** Then the whole page waits. Put it into a component inside `Suspense`.
- **`router.push` for every letter.**
- **A filter only in the state.** It is gone after a reload.

## Check yourself

1. What is the advantage of a search word in the address?
2. How does a page get to `?search=tea`?
3. Why is `searchParams.search` sometimes a list?
4. Why does `LiveSearch` use `replace` and not `push`?

## Answers

1. It stays after a reload, you can share it, and the back button works.
2. With the prop `searchParams`, for which you have to wait.
3. The same name can appear several times in an address.
4. So that not every letter becomes a step for the back button.
